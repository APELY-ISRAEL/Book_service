import { z } from 'zod';
import { uuidId } from '../shared/fields.js';

// Private note of a shop about one of its clients, never shown to the client.
// /shops/:shopId/clients/:userId/note — PUT creates or replaces, DELETE removes.

// ── Shop Client Params ──

export const ShopClientParam = z.object({
  shopId: uuidId('shop ID'),
  userId: uuidId('client ID'),
});

// ── Upsert Shop Client Note Request ──

export const UpsertShopClientNoteRequest = z.object({
  note: z.string().trim().min(1, 'Note is required').max(2000),
}).strict();

// ── Type exports ──

export type ShopClientParamInput = z.infer<typeof ShopClientParam>;
export type UpsertShopClientNoteInput = z.infer<typeof UpsertShopClientNoteRequest>;
