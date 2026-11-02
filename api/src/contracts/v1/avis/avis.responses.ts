import { z } from 'zod';
import { paginated } from '../shared/pagination.js';

// ── Moderation Status ──
// null = never reported. An owner reports a review, an admin keeps or removes it.

export const ModerationStatusSchema = z.enum(['reported', 'kept', 'removed']);
export type ModerationStatusType = z.infer<typeof ModerationStatusSchema>;

// ── Avis Response ──

export const AvisResponse = z.object({
  id: z.string().uuid(),
  bookingId: z.string().uuid(),
  rating: z.number().int(),
  comment: z.string().nullable(),
  moderationStatus: ModerationStatusSchema.nullable(),
  reportedAt: z.string().datetime().nullable(),
  reportReason: z.string().nullable(),
  ownerReply: z.string().nullable(),
  ownerRepliedAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

// ── Paginated Avis Response ──

export const PaginatedAvisResponse = paginated(AvisResponse);

// ── Owner Avis Response ──
// Reviews of a shop as seen by its owner, with who wrote them and about what.

export const OwnerAvisResponse = AvisResponse.extend({
  customerName: z.string(),
  serviceName: z.string(),
});

export const PaginatedOwnerAvisResponse = paginated(OwnerAvisResponse);

// ── Rating Summary Response ──
// Aggregate for a shop or a service. `averageRating` is null when there are no reviews.

export const RatingSummaryResponse = z.object({
  averageRating: z.number().min(1).max(5).nullable(),
  totalReviews: z.number().int(),
});

// ── Type exports ──

export type AvisResponseType = z.infer<typeof AvisResponse>;
export type PaginatedAvisResponseType = z.infer<typeof PaginatedAvisResponse>;
export type RatingSummaryResponseType = z.infer<typeof RatingSummaryResponse>;
