import type { AvisEntity, AvisWithContext, IAvisRepo, IBookingRepo, IShopRepo, PaginatedResult, RatingSummary } from '../repositories/interfaces.js';
import type { AvisListQueryInput, CreateAvisInput, OwnerAvisListQueryInput, ReplyAvisInput, ReportAvisInput, UpdateAvisInput } from '../contracts/v1/avis/index.js';
import { AppError } from '../lib/errors.js';
import type { NotificationService } from './notification.service.js';
import { requireOwnedShop } from './ownership.js';

export class AvisError extends AppError {}

/**
 * Reviews: one per COMPLETED booking, written by the booking's customer. The
 * shop owner can report one; an admin then keeps or removes it (removed reviews
 * are hidden from lists and ratings).
 */
export class AvisService {
  constructor(
    private repo: IAvisRepo,
    private bookingRepo: IBookingRepo,
    private shopRepo: IShopRepo,
    private notifications: NotificationService,
  ) {}

  async list(query: AvisListQueryInput): Promise<PaginatedResult<AvisEntity>> {
    return this.repo.findAll(query);
  }

  async summaryForShop(shopId: string): Promise<RatingSummary> {
    return this.repo.ratingSummary({ shopId });
  }

  async summaryForService(serviceId: string): Promise<RatingSummary> {
    return this.repo.ratingSummary({ serviceId });
  }

  async get(id: string): Promise<AvisEntity> {
    const avis = await this.repo.findById(id);
    if (!avis) throw new AvisError('Review not found', 404);
    return avis;
  }

  async create(userId: string, input: CreateAvisInput): Promise<AvisEntity> {
    const booking = await this.bookingRepo.findById(input.bookingId);
    if (!booking || booking.customerId !== userId) throw new AvisError('Booking not found', 404);
    if (booking.status !== 'COMPLETED') throw new AvisError('You can only review a completed booking', 409);
    if (await this.repo.findByBookingId(booking.id)) throw new AvisError('This booking has already been reviewed', 409);

    return this.repo.create({
      bookingId: booking.id,
      rating: input.rating,
      comment: input.comment ?? null,
    });
  }

  async update(userId: string, id: string, input: UpdateAvisInput): Promise<AvisEntity> {
    await this.requireAuthor(userId, id);
    const updated = await this.repo.update(id, input);
    if (!updated) throw new AvisError('Review not found', 404);
    return updated;
  }

  async delete(userId: string, id: string): Promise<void> {
    await this.requireAuthor(userId, id);
    await this.repo.delete(id);
  }

  async listForShop(ownerId: string, shopId: string, query: OwnerAvisListQueryInput): Promise<PaginatedResult<AvisWithContext>> {
    await requireOwnedShop(this.shopRepo, shopId, ownerId);
    return this.repo.findForShop(shopId, query);
  }

  /** The owner of the reviewed shop answers publicly; the customer is told. */
  async reply(userId: string, id: string, input: ReplyAvisInput): Promise<AvisEntity> {
    const avis = await this.requireShopOwner(userId, id);
    if (avis.moderationStatus === 'removed') throw new AvisError('This review has been removed', 409);

    const updated = await this.repo.update(id, { ownerReply: input.reply, ownerRepliedAt: new Date() });
    if (!updated) throw new AvisError('Review not found', 404);

    const booking = await this.bookingRepo.findById(avis.bookingId);
    if (booking) await this.notifications.notify(booking.customerId, 'Réponse à votre avis', input.reply, booking.id);
    return updated;
  }

  async deleteReply(userId: string, id: string): Promise<AvisEntity> {
    await this.requireShopOwner(userId, id);
    const updated = await this.repo.update(id, { ownerReply: null, ownerRepliedAt: null });
    if (!updated) throw new AvisError('Review not found', 404);
    return updated;
  }

  /** The owner of the reviewed shop flags the review for the platform. */
  async report(userId: string, id: string, input: ReportAvisInput): Promise<AvisEntity> {
    const avis = await this.requireShopOwner(userId, id);
    if (avis.moderationStatus === 'reported') throw new AvisError('This review is already reported', 409);
    if (avis.moderationStatus) throw new AvisError('This review has already been moderated', 409);

    const updated = await this.repo.update(id, {
      moderationStatus: 'reported',
      reportedAt: new Date(),
      reportReason: input.reason,
    });
    if (!updated) throw new AvisError('Review not found', 404);
    return updated;
  }

  private async requireShopOwner(userId: string, id: string): Promise<AvisEntity> {
    const avis = await this.get(id);
    const shopId = await this.bookingRepo.findShopId(avis.bookingId);
    const shop = shopId ? await this.shopRepo.findById(shopId) : null;
    if (!shop || shop.ownerId !== userId) throw new AvisError('You can only manage reviews of your own shops', 403);
    return avis;
  }

  private async requireAuthor(userId: string, id: string): Promise<AvisEntity> {
    const avis = await this.get(id);
    const booking = await this.bookingRepo.findById(avis.bookingId);
    if (!booking || booking.customerId !== userId) throw new AvisError('You can only edit your own reviews', 403);
    return avis;
  }
}
