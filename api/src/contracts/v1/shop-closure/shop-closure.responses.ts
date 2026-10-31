import { z } from 'zod';

// ── Shop Closure Response ──

export const ShopClosureResponse = z.object({
  id: z.string().uuid(),
  shopId: z.string().uuid(),
  fromDate: z.string(),
  toDate: z.string(),
  reason: z.string().nullable(),
  createdAt: z.string().datetime(),
});

// ── Shop Closure List Response ──

export const ShopClosureListResponse = z.array(ShopClosureResponse);

// ── Type exports ──

export type ShopClosureResponseType = z.infer<typeof ShopClosureResponse>;
export type ShopClosureListResponseType = z.infer<typeof ShopClosureListResponse>;
