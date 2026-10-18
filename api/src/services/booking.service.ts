import type { BookingEntity, BookingStatus, IBookingRepo, IServiceRepo, IShopRepo, PaginatedResult } from '../repositories/interfaces.js';
import type { BookingListQueryInput, CreateBookingInput, UpdateBookingStatusInput } from '../contracts/v1/booking/index.js';
import { AppError } from '../lib/errors.js';
import { requireService, requireShop } from './ownership.js';
import type { AvailabilityService } from './availability.service.js';
import type { NotificationService } from './notification.service.js';

export class BookingError extends AppError {}

// ── Status workflow ──
// Customer: may cancel a PENDING/ACCEPTED booking before it starts.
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

export class BookingService {
  constructor(
    private repo: IBookingRepo,
    private serviceRepo: IServiceRepo,
    private shopRepo: IShopRepo,
    private availability: AvailabilityService,
    private notifications: NotificationService,
  ) {}

  async create(customerId: string, input: CreateBookingInput): Promise<BookingEntity> {
    const service = await requireService(this.serviceRepo, input.serviceId);
    if (!service.isActive) throw new BookingError('Service is not available', 400);

    const shop = await requireShop(this.shopRepo, service.shopId);
    if (shop.ownerId === customerId) throw new BookingError('You cannot book your own shop', 400);

    const startAt = new Date(input.startAt);
    const endAt = new Date(startAt.getTime() + service.durationMinutes * 60_000);
    if (!(await this.availability.fitsOpeningHours(service, startAt))) {
      throw new BookingError('The shop is not open for this time slot', 409);
    }

    const booking = await this.repo.createIfNoOverlap(shop.id, {
      customerId,
      serviceId: service.id,
      startAt,
      endAt,
      priceAtBooking: service.price,
      status: 'PENDING',
      comment: input.comment ?? null,
    });
    if (!booking) throw new BookingError('This time slot is no longer available', 409);

    await this.notifications.notify(
      shop.ownerId,
      'New booking request',
      `New booking for "${service.name}" on ${startAt.toISOString()}.`,
      booking.id,
    );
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
    const { booking, ownerId } = await this.requireParticipant(userId, id);
    const isOwner = ownerId === userId;
    const allowed = (isOwner ? OWNER_TRANSITIONS : CUSTOMER_TRANSITIONS)[booking.status];

    if (!allowed.includes(input.status)) {
      throw new BookingError(`Cannot change a ${STATUS_LABELS[booking.status]} booking to ${STATUS_LABELS[input.status]}`, 409);
    }
    const started = booking.startAt.getTime() <= Date.now();
    if (!isOwner && input.status === 'CANCELLED' && started) {
      throw new BookingError('A booking cannot be cancelled once it has started', 409);
    }
    if (isOwner && input.status === 'COMPLETED' && !started) {
      throw new BookingError('A booking can only be completed once it has started', 409);
    }

    const updated = await this.repo.updateStatus(id, input.status);
    if (!updated) throw new BookingError('Booking not found', 404);

    await this.notifications.notify(
      isOwner ? booking.customerId : ownerId,
      `Booking ${STATUS_LABELS[input.status]}`,
      `The booking of ${booking.startAt.toISOString()} is now ${STATUS_LABELS[input.status]}.`,
      booking.id,
    );
    return updated;
  }

  private async requireParticipant(userId: string, id: string): Promise<{ booking: BookingEntity; ownerId: string }> {
    const booking = await this.repo.findById(id);
    if (!booking) throw new BookingError('Booking not found', 404);

    const shopId = await this.repo.findShopId(id);
    const shop = shopId ? await this.shopRepo.findById(shopId) : null;
    if (!shop) throw new BookingError('Booking not found', 404);

    if (booking.customerId !== userId && shop.ownerId !== userId) {
      // 404 rather than 403: don't reveal other people's bookings.
      throw new BookingError('Booking not found', 404);
    }
    return { booking, ownerId: shop.ownerId };
  }
}
