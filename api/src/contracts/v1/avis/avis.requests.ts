import { z } from 'zod';
import { optionalText, uuidId } from '../shared/fields.js';
import { paginationQueryShape } from '../shared/pagination.js';

const ratingField = z.number().int('Rating must be an integer').min(1, 'Rating must be between 1 and 5').max(5, 'Rating must be between 1 and 5');

// ── Create Avis Request ──
// One review per reservation (unique bookingId). The route checks the
// reservation belongs to the caller and is COMPLETED.

export const CreateAvisRequest = z.object({
  bookingId: uuidId('reservation ID'),
  rating: ratingField,
  comment: optionalText(1000).optional(),
}).strict();

// ── Update Avis Request ──

export const UpdateAvisRequest = z.object({
  rating: ratingField,
  comment: optionalText(1000).nullable(),
}).partial().strict();

// ── Report Avis Request ──
// The shop owner flags a review for the platform (moderationStatus → reported).

export const ReportAvisRequest = z.object({
  reason: z.string().trim().min(3, 'Reason must be at least 3 characters').max(500),
}).strict();

// ── Avis ID Param ──

export const AvisIdParam = z.object({
  id: uuidId('review ID'),
});

// ── Avis List Query ──

export const AvisListQuery = z.object({
  ...paginationQueryShape,
  shopId: uuidId('shop ID').optional(),
  serviceId: uuidId('service ID').optional(),
  minRating: z.coerce.number().int().min(1).max(5).optional(),
});

// ── Type exports ──

export type CreateAvisInput = z.infer<typeof CreateAvisRequest>;
export type UpdateAvisInput = z.infer<typeof UpdateAvisRequest>;
export type ReportAvisInput = z.infer<typeof ReportAvisRequest>;
export type AvisIdParamInput = z.infer<typeof AvisIdParam>;
export type AvisListQueryInput = z.infer<typeof AvisListQuery>;
