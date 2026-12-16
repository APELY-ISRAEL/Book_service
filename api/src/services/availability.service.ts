import type {
  AvailabilityEntity,
  IAvailabilityRepo,
  IBookingRepo,
  IServiceRepo,
  IShopClosureRepo,
  IShopRepo,
  IShopSettingsRepo,
  IStaffMemberRepo,
  ServiceEntity,
} from '../repositories/interfaces.js';
import type { AvailabilityListQueryInput, AvailableSlotsQueryInput, CreateAvailabilityInput, UpdateAvailabilityInput } from '../contracts/v1/availability/index.js';
import { AppError } from '../lib/errors.js';
import { dayOfWeekOf, localDateOf, localMinutesOf, localToUtc, toMinutes } from '../lib/time.js';
import { requireOwnedShop, requireService, requireShop } from './ownership.js';

export class AvailabilityError extends AppError {}

/** Granularity of the start times offered to customers. */
const SLOT_STEP_MINUTES = Number(process.env.SLOT_STEP_MINUTES) > 0 ? Number(process.env.SLOT_STEP_MINUTES) : 15;
const HOUR_MS = 60 * 60 * 1000;

export interface TimeSlot {
  startAt: Date;
  endAt: Date;
}

/**
 * Opening hours of a shop. A row is either weekly (`specificDate` null, applies
 * every `dayOfWeek`) or an exception for one date, which replaces the weekly
 * rows of that day (an inactive exception = closed that day).
 *
 * `staffId` null = hours of the whole shop; set = hours of one professional,
 * used instead of the shop's when that professional is booked. Closures
 * (shop_closures) remove every slot of the days they cover.
 */
export class AvailabilityService {
  constructor(
    private repo: IAvailabilityRepo,
    private shopRepo: IShopRepo,
    private serviceRepo: IServiceRepo,
    private bookingRepo: IBookingRepo,
    private staffRepo: IStaffMemberRepo,
    private closureRepo: IShopClosureRepo,
    private settingsRepo: IShopSettingsRepo,
  ) {}

  async list(shopId: string, query: AvailabilityListQueryInput): Promise<AvailabilityEntity[]> {
    await requireShop(this.shopRepo, shopId);
    return this.repo.findByShopId(shopId, query);
  }

  async create(ownerId: string, shopId: string, input: CreateAvailabilityInput): Promise<AvailabilityEntity> {
    await requireOwnedShop(this.shopRepo, shopId, ownerId);
    const candidate = {
      staffId: input.staffId ?? null,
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
      staffId: input.staffId !== undefined ? input.staffId : current.staffId,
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

  /** Free start times for a service on a date (shop-local): only what a customer can actually book. */
  async getAvailableSlots(query: AvailableSlotsQueryInput) {
    const service = await requireService(this.serviceRepo, query.serviceId);
    if (!service.isActive) throw new AvailabilityError('Service is not available', 400);
    if (query.staffId) await this.assertStaffOfShop(service.shopId, query.staffId);

    const windows = await this.windowsFor(service.shopId, query.date, query.staffId ?? null);
    const dayStart = localToUtc(query.date, 0);
    const dayEnd = localToUtc(query.date, 24 * 60);
    const taken = await this.bookingRepo.findActiveOverlapping(service.shopId, dayStart, dayEnd);
    const settings = await this.settingsRepo.findOrCreate(service.shopId);
    const now = Date.now();
    // Same limits as BookingService.assertBookable.
    const earliest = now + settings.minNoticeHours * HOUR_MS;
    const latest = now + settings.bookingHorizonDays * 24 * HOUR_MS;

    const slots: TimeSlot[] = [];
    for (const window of windows) {
      const open = toMinutes(window.startTime);
      const close = toMinutes(window.endTime);
      for (let start = open; start + service.durationMinutes <= close; start += SLOT_STEP_MINUTES) {
        const startAt = localToUtc(query.date, start);
        const endAt = new Date(startAt.getTime() + service.durationMinutes * 60_000);
        if (startAt.getTime() <= now || startAt.getTime() < earliest || startAt.getTime() > latest) continue;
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

  /** Whether [startAt, startAt + duration[ fits entirely in one opening window (of the professional, if given). */
  async fitsOpeningHours(service: ServiceEntity, startAt: Date, staffId: string | null = null): Promise<boolean> {
    const date = localDateOf(startAt);
    const start = localMinutesOf(startAt);
    const end = start + service.durationMinutes;
    const windows = await this.windowsFor(service.shopId, date, staffId);
    return windows.some((window) => toMinutes(window.startTime) <= start && end <= toMinutes(window.endTime));
  }

  // ── Internals ──

  /**
   * Opening windows on `date`: none if the shop is closed that day; the
   * professional's own hours when they have a weekly schedule or a row for
   * that date, otherwise the shop's.
   */
  private async windowsFor(shopId: string, date: string, staffId: string | null): Promise<AvailabilityEntity[]> {
    if (await this.closureRepo.findCovering(shopId, date)) return [];
    const dayOfWeek = dayOfWeekOf(date);
    if (staffId) {
      // Their own hours apply when they have a weekly schedule, or a row for this very date.
      // A one-off date in the past no longer replaces the shop's hours.
      const own = await this.repo.findByShopId(shopId, { staffId });
      if (own.some((row) => row.specificDate === null || row.specificDate === date)) {
        return this.repo.findForDate(shopId, date, dayOfWeek, staffId);
      }
    }
    return this.repo.findForDate(shopId, date, dayOfWeek);
  }

  private async assertStaffOfShop(shopId: string, staffId: string): Promise<void> {
    const member = await this.staffRepo.findById(staffId);
    if (!member || member.shopId !== shopId) throw new AvailabilityError('Staff member not found in this shop', 400);
  }

  private async requireOwned(ownerId: string, id: string): Promise<AvailabilityEntity> {
    const availability = await this.repo.findById(id);
    if (!availability) throw new AvailabilityError('Availability not found', 404);
    await requireOwnedShop(this.shopRepo, availability.shopId, ownerId);
    return availability;
  }

  private async assertValid(
    shopId: string,
    row: Pick<AvailabilityEntity, 'staffId' | 'dayOfWeek' | 'startTime' | 'endTime' | 'specificDate' | 'isActive'>,
    excludeId?: string,
  ): Promise<void> {
    if (toMinutes(row.endTime) <= toMinutes(row.startTime)) {
      throw new AvailabilityError('endTime must be after startTime', 400);
    }
    if (row.specificDate && dayOfWeekOf(row.specificDate) !== row.dayOfWeek) {
      throw new AvailabilityError(`${row.specificDate} is a ${dayOfWeekOf(row.specificDate)}, not a ${row.dayOfWeek}`, 400);
    }
    if (row.staffId) await this.assertStaffOfShop(shopId, row.staffId);

    // No overlapping windows on the same day for the same owner of the hours
    // (the shop, or one professional): weekly vs weekly, or same exception date.
    const siblings = await this.repo.findByShopId(shopId);
    const overlap = siblings.find((other) =>
      other.id !== excludeId
      && other.staffId === row.staffId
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
