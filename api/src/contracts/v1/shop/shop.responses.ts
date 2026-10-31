import { z } from 'zod';
import { paginated } from '../shared/pagination.js';

// ── Shop Status ──
// `pending` until the platform validates the shop.

export const ShopStatusSchema = z.enum(['pending', 'active', 'suspended']);
export type ShopStatusType = z.infer<typeof ShopStatusSchema>;

// ── Shop Response ──

export const ShopResponse = z.object({
  id: z.string().uuid(),
  ownerId: z.string().uuid(),
  categoryId: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  address: z.string(),
  postalCode: z.string(),
  ville: z.string(),
  pays: z.string(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  phone: z.string().nullable(),
  status: ShopStatusSchema,
  isOnlineBookingEnabled: z.boolean(),
  isVerified: z.boolean(),
  /* Signed URL of the primary photo, when the route resolves it. */
  primaryPhotoUrl: z.string().url().nullable().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

// ── Paginated Shops Response ──

export const PaginatedShopsResponse = paginated(ShopResponse);

// ── Type exports ──

export type ShopResponseType = z.infer<typeof ShopResponse>;
export type PaginatedShopsResponseType = z.infer<typeof PaginatedShopsResponse>;
