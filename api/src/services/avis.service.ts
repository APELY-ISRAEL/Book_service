import type { AvisEntity, IAvisRepo, IBookingRepo, PaginatedResult, RatingSummary } from '../repositories/interfaces.js';
import type { AvisListQueryInput, CreateAvisInput, UpdateAvisInput } from '../contracts/v1/avis/index.js';
import { AppError } from '../lib/errors.js';

export class AvisError extends AppError {}

/** Reviews: one per COMPLETED booking, written by the booking's customer. */
export class AvisService {
  constructor(private repo: IAvisRepo, private bookingRepo: IBookingRepo) {}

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

  private async requireAuthor(userId: string, id: string): Promise<AvisEntity> {
    const avis = await this.get(id);
    const booking = await this.bookingRepo.findById(avis.bookingId);
    if (!booking || booking.customerId !== userId) throw new AvisError('You can only edit your own reviews', 403);
    return avis;
  }
}
