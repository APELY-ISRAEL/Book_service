import { z } from 'zod';
import { uuidId } from '../shared/fields.js';

// ── Add Favori Request ──
// `userId` comes from the authenticated user.

export const AddFavoriRequest = z.object({
  shopId: uuidId('shop ID'),
}).strict();

// ── Favori Param ──
// DELETE /favoris/:shopId — unique (userId, shopId).

export const FavoriParam = z.object({
  shopId: uuidId('shop ID'),
});

// ── Type exports ──

export type AddFavoriInput = z.infer<typeof AddFavoriRequest>;
export type FavoriParamInput = z.infer<typeof FavoriParam>;
