import { z } from 'zod';
import { photoUploadUrlResponse } from '../shared/upload.js';

// ── Signed upload URL ──

export const ShopPhotoUploadUrlResponse = photoUploadUrlResponse;

// ── Shop Photo Response ──
// `objectKey` stays server-side; the route exposes a short-lived signed `url`.

export const ShopPhotoResponse = z.object({
  id: z.string().uuid(),
  shopId: z.string().uuid(),
  url: z.string().url(),
  caption: z.string().nullable(),
  position: z.number().int(),
  isPrimary: z.boolean(),
  createdAt: z.string().datetime(),
});

// ── Shop Photo List Response ──

export const ShopPhotoListResponse = z.array(ShopPhotoResponse);

// ── Type exports ──

export type ShopPhotoUploadUrlResponseType = z.infer<typeof ShopPhotoUploadUrlResponse>;
export type ShopPhotoResponseType = z.infer<typeof ShopPhotoResponse>;
export type ShopPhotoListResponseType = z.infer<typeof ShopPhotoListResponse>;
