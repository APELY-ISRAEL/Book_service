import type { AvailabilityEntity, IAvailabilityRepo, IBookingRepo, IServiceRepo, IShopRepo, ServiceEntity } from '../repositories/interfaces.js';
import type { AvailabilityListQueryInput, AvailableSlotsQueryInput, CreateAvailabilityInput, UpdateAvailabilityInput } from '../contracts/v1/availability/index.js';
import { AppError } from '../lib/errors.js';
import { dayOfWeekOf, localDateOf, localMinutesOf, localToUtc, toMinutes } from '../lib/time.js';
import { requireOwnedShop, requireService, requireShop } from './ownership.js';

export class AvailabilityError extends AppError {}

/** Granularity of the start times offered to customers. */
const SLOT_STEP_MINUTES = Number(process.env.SLOT_STEP_MINUTES) > 0 ? Number(process.env.SLOT_STEP_MINUTES) : 15;

export interface TimeSlot {
  startAt: Date;
  endAt: Date;
}

/**
 * Opening hours of a shop. A row is either weekly (`specificDate` null, applies
 * every `dayOfWeek`) or an exception for one date, which replaces the weekly
 * rows of that day (an inactive exception = closed that day).
 */
export class AvailabilityService {
  constructor(
    private repo: IAvailabilityRepo,
    private shopRepo: IShopRepo,
    private serviceRepo: IServiceRepo,
    private bookingRepo: IBookingRepo,
  ) {}

  async list(shopId: string, query: AvailabilityListQueryInput): Promise<AvailabilityEntity[]> {
    await requireShop(this.shopRepo, shopId);
    return this.repo.findByShopId(shopId, query);
  }

  async create(ownerId: string, shopId: string, input: CreateAvailabilityInput): Promise<AvailabilityEntity> {
    await requireOwnedShop(this.shopRepo, shopId, ownerId);
    const candidate = {
      dayOfWeek: input.dayOfWeek,
      startTime: input.startTime,
      endTime: input.endTime,
      specificDate: input.specificDate ?? null,
      isActive: input.isActive,
    };
    await this.assertValid(shopId, candidate);
    return this.repo.create({ shopId, ...candidate });
  }

  async update(ownerId: string, id: string, input: UpdateAvailabilityInput): Promise<AvailabilityEntity> {
    const current = await this.requireOwned(ownerId, id);
    // PATCH may send a single bound: validate the merged row.
    const merged = {
      dayOfWeek: input.dayOfWeek ?? current.dayOfWeek,
      startTime: input.startTime ?? current.startTime,
      endTime: input.endTime ?? current.endTime,
      specificDate: input.specificDate !== undefined ? input.specificDate : current.specificDate,
      isActive: input.isActive ?? current.isActive,
    };
    await this.assertValid(current.shopId, merged, id);

    const updated = await this.repo.update(id, merged);
    if (!updated) throw new AvailabilityError('Availability not found', 404);
    return updated;
  }

  async delete(ownerId: string, id: string): Promise<void> {
    await this.requireOwned(ownerId, id);
    await this.repo.delete(id);
  }

  // ── Booking slots ──

  /** Free start times for a service on a date (shop-local), excluding past and taken slots. */
  async getAvailableSlots(query: AvailableSlotsQueryInput) {
    const service = await requireService(this.serviceRepo, query.serviceId);
    if (!service.isActive) throw new AvailabilityError('Service is not available', 400);

    const windows = await this.repo.findForDate(service.shopId, query.date, dayOfWeekOf(query.date));
    const dayStart = localToUtc(query.date, 0);
    const dayEnd = localToUtc(query.date, 24 * 60);
    const taken = await this.bookingRepo.findActiveOverlapping(service.shopId, dayStart, dayEnd);
    const now = Date.now();

    const slots: TimeSlot[] = [];
    for (const window of windows) {
      const open = toMinutes(window.startTime);
      const close = toMinutes(window.endTime);
      for (let start = open; start + service.durationMinutes <= close; start += SLOT_STEP_MINUTES) {
        const startAt = localToUtc(query.date, start);
        const endAt = new Date(startAt.getTime() + service.durationMinutes * 60_000);
        if (startAt.getTime() <= now) continue;
        if (taken.some((booking) => booking.startAt < endAt && booking.endAt > startAt)) continue;
        slots.push({ startAt, endAt });
      }
    }
    slots.sort((a, b) => a.startAt.getTime() - b.startAt.getTime());

    return {
      serviceId: service.id,
      date: query.date,
      durationMinutes: service.durationMinutes,
      slots,
    };
  }

  /** Whether [startAt, startAt + duration[ fits entirely in one opening window of the service's shop. */
  async fitsOpeningHours(service: ServiceEntity, startAt: Date): Promise<boolean> {
    const date = localDateOf(startAt);
    const start = localMinutesOf(startAt);
    const end = start + service.durationMinutes;
    const windows = await this.repo.findForDate(service.shopId, date, dayOfWeekOf(date));
    return windows.some((window) => toMinutes(window.startTime) <= start && end <= toMinutes(window.endTime));
  }

  // ── Internals ──

  private async requireOwned(ownerId: string, id: string): Promise<AvailabilityEntity> {
    const availability = await this.repo.findById(id);
    if (!availability) throw new AvailabilityError('Availability not found', 404);
    await requireOwnedShop(this.shopRepo, availability.shopId, ownerId);
    return availability;
  }

  private async assertValid(
    shopId: string,
    row: Pick<AvailabilityEntity, 'dayOfWeek' | 'startTime' | 'endTime' | 'specificDate' | 'isActive'>,
    excludeId?: string,
  ): Promise<void> {
    if (toMinutes(row.endTime) <= toMinutes(row.startTime)) {
      throw new AvailabilityError('endTime must be after startTime', 400);
    }
    if (row.specificDate && dayOfWeekOf(row.specificDate) !== row.dayOfWeek) {
      throw new AvailabilityError(`${row.specificDate} is a ${dayOfWeekOf(row.specificDate)}, not a ${row.dayOfWeek}`, 400);
    }

    // No overlapping windows on the same day (weekly vs weekly, or same exception date).
    const siblings = await this.repo.findByShopId(shopId);
    const overlap = siblings.find((other) =>
      other.id !== excludeId
      && other.isActive && row.isActive
      && other.specificDate === row.specificDate
      && (row.specificDate !== null || other.dayOfWeek === row.dayOfWeek)
      && toMinutes(other.startTime) < toMinutes(row.endTime)
      && toMinutes(row.startTime) < toMinutes(other.endTime));
    if (overlap) {
      throw new AvailabilityError(`Overlaps the existing slot ${overlap.startTime}–${overlap.endTime}`, 409);
    }
  }
}
