import { z } from 'zod';

// ── Shop Client Note Response ──

export const ShopClientNoteResponse = z.object({
  shopId: z.string().uuid(),
  userId: z.string().uuid(),
  note: z.string(),
  updatedAt: z.string().datetime(),
});

// ── Type exports ──

export type ShopClientNoteResponseType = z.infer<typeof ShopClientNoteResponse>;
