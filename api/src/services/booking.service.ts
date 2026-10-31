import type {
  BookingEntity,
  BookingStatus,
  IBookingRepo,
  IServiceRepo,
  IServiceStaffRepo,
  IShopRepo,
  IShopSettingsRepo,
  ISlotAlertRepo,
  IStaffMemberRepo,
  PaginatedResult,
  ServiceEntity,
  ShopEntity,
  ShopSettingsEntity,
} from '../repositories/interfaces.js';
import type { BookingListQueryInput, CreateBookingInput, RescheduleBookingInput, UpdateBookingStatusInput } from '../contracts/v1/booking/index.js';
import type { NotificationTypeType } from '../contracts/v1/notification/index.js';
import { AppError } from '../lib/errors.js';
import { formatLocalDateTime, localDateOf } from '../lib/time.js';
import { requireService, requireShop } from './ownership.js';
import type { AvailabilityService } from './availability.service.js';
import type { NotificationService } from './notification.service.js';

export class BookingError extends AppError {}

const HOUR_MS = 60 * 60 * 1000;

// ── Status workflow ──
// Customer: may cancel a PENDING/ACCEPTED booking before it starts (and before
//           the shop's cancellation delay).
// Owner:    accepts/rejects PENDING, completes (after start) or cancels ACCEPTED.

const CUSTOMER_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  PENDING: ['CANCELLED'],
  ACCEPTED: ['CANCELLED'],
  REJECTED: [],
  CANCELLED: [],
  COMPLETED: [],
};

const OWNER_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  PENDING: ['ACCEPTED', 'REJECTED'],
  ACCEPTED: ['COMPLETED', 'CANCELLED'],
  REJECTED: [],
  CANCELLED: [],
  COMPLETED: [],
};

const STATUS_LABELS: Record<BookingStatus, string> = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
};

// Notifications are shown as-is in the French apps.
const NOTIFICATION_TITLES: Record<BookingStatus, string> = {
  PENDING: 'Rendez-vous en attente',
  ACCEPTED: 'Rendez-vous confirmé',
  REJECTED: 'Rendez-vous refusé',
  CANCELLED: 'Rendez-vous annulé',
  COMPLETED: 'Rendez-vous terminé',
};

const NOTIFICATION_TYPES: Record<BookingStatus, NotificationTypeType> = {
  PENDING: 'booking_created',
  ACCEPTED: 'booking_confirmed',
  REJECTED: 'booking_rejected',
  CANCELLED: 'booking_cancelled',
  COMPLETED: 'general',
};

/** PENDING/ACCEPTED: the booking still holds its slot. */
const isActive = (status: BookingStatus) => status === 'PENDING' || status === 'ACCEPTED';

interface Participant {
  booking: BookingEntity;
  shop: ShopEntity;
  isOwner: boolean;
}

export class BookingService {
  constructor(
    private repo: IBookingRepo,
    private serviceRepo: IServiceRepo,
    private shopRepo: IShopRepo,
    private availability: AvailabilityService,
    private notifications: NotificationService,
    private settingsRepo: IShopSettingsRepo,
    private staffRepo: IStaffMemberRepo,
    private serviceStaffRepo: IServiceStaffRepo,
    private slotAlertRepo: ISlotAlertRepo,
  ) {}

  async create(customerId: string, input: CreateBookingInput): Promise<BookingEntity> {
    const service = await requireService(this.serviceRepo, input.serviceId);
    if (!service.isActive) throw new BookingError('Service is not available', 400);

    const shop = await requireShop(this.shopRepo, service.shopId);
    if (shop.ownerId === customerId) throw new BookingError('You cannot book your own shop', 400);
    if (shop.status !== 'active') throw new BookingError('This shop is not taking bookings', 409);
    if (!shop.isOnlineBookingEnabled) throw new BookingError('Online booking is disabled for this shop', 409);

    const settings = await this.settingsRepo.findOrCreate(shop.id);
    const startAt = new Date(input.startAt);
    const endAt = new Date(startAt.getTime() + service.durationMinutes * 60_000);
    const staffId = input.staffId ?? null;
    await this.assertBookable(service, settings, startAt, staffId, true);

    const status: BookingStatus = settings.autoConfirm ? 'ACCEPTED' : 'PENDING';
    const booking = await this.repo.createIfNoOverlap(shop.id, {
      customerId,
      serviceId: service.id,
      staffId,
      startAt,
      endAt,
      priceAtBooking: service.price,
      status,
      comment: input.comment ?? null,
    });
    if (!booking) throw new BookingError('This time slot is no longer available', 409);

    await this.notifications.notify(
      shop.ownerId,
      status === 'ACCEPTED' ? 'Nouvelle réservation' : 'Nouvelle demande de réservation',
      `« ${service.name} » le ${formatLocalDateTime(startAt)}.${status === 'PENDING' ? ' À confirmer.' : ''}`,
      booking.id,
      'booking_created',
    );
    if (status === 'ACCEPTED') {
      await this.notifications.notify(
        customerId,
        NOTIFICATION_TITLES.ACCEPTED,
        `« ${service.name} » le ${formatLocalDateTime(startAt)}.`,
        booking.id,
        'booking_confirmed',
      );
    }
    return booking;
  }

  /** Bookings made by the customer. */
  async listMine(customerId: string, query: BookingListQueryInput): Promise<PaginatedResult<BookingEntity>> {
    return this.repo.findAll({ ...query, customerId });
  }

  /** Bookings received by the owner's shops (optionally one shop via `shopId`). */
  async listForOwner(ownerId: string, query: BookingListQueryInput): Promise<PaginatedResult<BookingEntity>> {
    return this.repo.findAll({ ...query, ownerId });
  }

  /** A booking, visible to its customer and to the shop owner. */
  async get(userId: string, id: string): Promise<BookingEntity> {
    const { booking } = await this.requireParticipant(userId, id);
    return booking;
  }

  async updateStatus(userId: string, id: string, input: UpdateBookingStatusInput): Promise<BookingEntity> {
    const { booking, shop, isOwner } = await this.requireParticipant(userId, id);
    const allowed = (isOwner ? OWNER_TRANSITIONS : CUSTOMER_TRANSITIONS)[booking.status];

    if (!allowed.includes(input.status)) {
      throw new BookingError(`Cannot change a ${STATUS_LABELS[booking.status]} booking to ${STATUS_LABELS[input.status]}`, 409);
    }
    const started = booking.startAt.getTime() <= Date.now();
    if (!isOwner && input.status === 'CANCELLED') {
      if (started) throw new BookingError('A booking cannot be cancelled once it has started', 409);
      await this.assertCustomerMayChange(shop.id, booking);
    }
    if (isOwner && input.status === 'COMPLETED' && !started) {
      throw new BookingError('A booking can only be completed once it has started', 409);
    }

    const updated = await this.repo.updateStatus(id, input.status);
    if (!updated) throw new BookingError('Booking not found', 404);

    const service = await this.serviceRepo.findById(booking.serviceId);
    const what = service ? `« ${service.name} » du ` : 'Rendez-vous du ';
    await this.notifications.notify(
      isOwner ? booking.customerId : shop.ownerId,
      isOwner ? NOTIFICATION_TITLES[input.status] : 'Rendez-vous annulé par le client',
      `${what}${formatLocalDateTime(booking.startAt)}.`,
      booking.id,
      NOTIFICATION_TYPES[input.status],
    );
    if (input.status === 'CANCELLED' || input.status === 'REJECTED') await this.releaseSlot(booking, shop, service);
    return updated;
  }

  /** Move a PENDING/ACCEPTED booking (customer or owner). The old slot is released. */
  async reschedule(userId: string, id: string, input: RescheduleBookingInput): Promise<BookingEntity> {
    const { booking, shop, isOwner } = await this.requireParticipant(userId, id);
    if (!isActive(booking.status)) {
      throw new BookingError(`A ${STATUS_LABELS[booking.status]} booking cannot be moved`, 409);
    }
    if (booking.startAt.getTime() <= Date.now()) throw new BookingError('A booking cannot be moved once it has started', 409);
    if (!isOwner) await this.assertCustomerMayChange(shop.id, booking);

    const service = await requireService(this.serviceRepo, booking.serviceId);
    const settings = await this.settingsRepo.findOrCreate(shop.id);
    const startAt = new Date(input.startAt);
    const endAt = new Date(startAt.getTime() + service.durationMinutes * 60_000);
    const staffId = input.staffId !== undefined ? input.staffId : booking.staffId;
    // The owner may place a booking inside the minimum notice (e.g. on the phone).
    await this.assertBookable(service, settings, startAt, staffId, !isOwner);

    const conflicts = await this.repo.findActiveOverlapping(shop.id, startAt, endAt, booking.id);
    if (conflicts.length > 0) throw new BookingError('This time slot is no longer available', 409);

    const updated = await this.repo.update(id, { startAt, endAt, staffId, presenceConfirmedAt: null });
    if (!updated) throw new BookingError('Booking not found', 404);

    await this.notifications.notify(
      isOwner ? booking.customerId : shop.ownerId,
      'Rendez-vous déplacé',
      `« ${service.name} » : du ${formatLocalDateTime(booking.startAt)} au ${formatLocalDateTime(startAt)}.`,
      booking.id,
    );
    await this.releaseSlot(booking, shop, service);
    return updated;
  }

  /** « Confirmer ma présence » from the day-before reminder (customer only). */
  async confirmPresence(userId: string, id: string): Promise<BookingEntity> {
    const { booking, isOwner } = await this.requireParticipant(userId, id);
    if (isOwner) throw new BookingError('Only the customer can confirm their presence', 403);
    if (booking.status !== 'ACCEPTED') throw new BookingError('Only a confirmed booking can be confirmed', 409);
    if (booking.startAt.getTime() <= Date.now()) throw new BookingError('This booking has already started', 409);
    if (booking.presenceConfirmedAt) return booking;

    const updated = await this.repo.update(id, { presenceConfirmedAt: new Date() });
    if (!updated) throw new BookingError('Booking not found', 404);
    return updated;
  }

  // ── Internals ──

  private async requireParticipant(userId: string, id: string): Promise<Participant> {
    const booking = await this.repo.findById(id);
    if (!booking) throw new BookingError('Booking not found', 404);

    const shopId = await this.repo.findShopId(id);
    const shop = shopId ? await this.shopRepo.findById(shopId) : null;
    if (!shop) throw new BookingError('Booking not found', 404);

    if (booking.customerId !== userId && shop.ownerId !== userId) {
      // 404 rather than 403: don't reveal other people's bookings.
      throw new BookingError('Booking not found', 404);
    }
    return { booking, shop, isOwner: shop.ownerId === userId };
  }

  /** Shop rules for a new start time: notice, horizon, professional, opening hours. */
  private async assertBookable(
    service: ServiceEntity,
    settings: ShopSettingsEntity,
    startAt: Date,
    staffId: string | null,
    enforceNotice: boolean,
  ): Promise<void> {
    const now = Date.now();
    if (enforceNotice && startAt.getTime() < now + settings.minNoticeHours * HOUR_MS) {
      throw new BookingError(`Bookings must be made at least ${settings.minNoticeHours} h in advance`, 409);
    }
    if (startAt.getTime() > now + settings.bookingHorizonDays * 24 * HOUR_MS) {
      throw new BookingError(`Bookings open at most ${settings.bookingHorizonDays} days ahead`, 409);
    }

    if (staffId) {
      const member = await this.staffRepo.findById(staffId);
      if (!member || member.shopId !== service.shopId || !member.isActive) {
        throw new BookingError('This professional is not available in this shop', 400);
      }
      // A service with no assigned professional can be done by anyone.
      const performers = await this.serviceStaffRepo.findStaffIds(service.id);
      if (performers.length > 0 && !performers.includes(staffId)) {
        throw new BookingError('This professional does not perform this service', 400);
      }
    }

    if (!(await this.availability.fitsOpeningHours(service, startAt, staffId))) {
      throw new BookingError('The shop is not open for this time slot', 409);
    }
  }

  /** The customer may cancel/move only until `cancellationDelayHours` before the start. */
  private async assertCustomerMayChange(shopId: string, booking: BookingEntity): Promise<void> {
    const { cancellationDelayHours } = await this.settingsRepo.findOrCreate(shopId);
    if (booking.startAt.getTime() - Date.now() < cancellationDelayHours * HOUR_MS) {
      throw new BookingError(
        `This booking can no longer be changed online less than ${cancellationDelayHours} h before — contact the shop`,
        409,
      );
    }
  }

  /** Tell the clients waiting for that day (slot_alerts) that a slot is free again. */
  private async releaseSlot(booking: BookingEntity, shop: ShopEntity, service: ServiceEntity | null): Promise<void> {
    if (booking.startAt.getTime() <= Date.now()) return;
    try {
      const alerts = await this.slotAlertRepo.findMatching(shop.id, booking.serviceId, localDateOf(booking.startAt));
      const targets = alerts.filter((alert) => alert.userId !== booking.customerId);
      if (targets.length === 0) return;

      const what = service ? `« ${service.name} » chez ${shop.name}` : shop.name;
      await Promise.all(targets.map((alert) => this.notifications.notify(
        alert.userId,
        'Un créneau s\'est libéré',
        `${what} le ${formatLocalDateTime(booking.startAt)}.`,
        null,
        'slot_released',
      )));
      await this.slotAlertRepo.markNotified(targets.map((alert) => alert.id));
    } catch (err) {
      // Alerts are a bonus: never fail the cancellation because of them.
      console.error('[bookings] Failed to notify slot alerts', err);
    }
  }
}
