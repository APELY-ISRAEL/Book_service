import { z } from 'zod';
import { ShopResponse } from '../shop/shop.responses.js';

// ── Favori Response ──

export const FavoriResponse = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  shopId: z.string().uuid(),
  /* The favorited shop, when the route joins it. */
  shop: ShopResponse.optional(),
  createdAt: z.string().datetime(),
});

// ── Favori List Response ──

export const FavoriListResponse = z.array(FavoriResponse);

// ── Type exports ──

export type FavoriResponseType = z.infer<typeof FavoriResponse>;
export type FavoriListResponseType = z.infer<typeof FavoriListResponse>;
