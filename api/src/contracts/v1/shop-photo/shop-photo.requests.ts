import { z } from 'zod';
import { optionalText, uuidId } from '../shared/fields.js';
import { photoUploadUrlRequest } from '../shared/upload.js';

// ── Step 1: ask for a signed upload URL ──

export const ShopPhotoUploadUrlRequest = photoUploadUrlRequest;

// ── Step 3: register the uploaded object as a shop photo ──

export const CreateShopPhotoRequest = z.object({
  objectKey: z.string().min(1, 'objectKey is required'),
  caption: optionalText(255).optional(),
  position: z.number().int().nonnegative().optional(),
  isPrimary: z.boolean().default(false),
}).strict();

// ── Update Shop Photo Request ──

export const UpdateShopPhotoRequest = z.object({
  caption: optionalText(255).nullable(),
  position: z.number().int().nonnegative(),
  isPrimary: z.boolean(),
}).partial().strict();

// ── Reorder Shop Photos Request ──
// Full ordered list of the shop's photo IDs; index = new position.

export const ReorderShopPhotosRequest = z.object({
  photoIds: z.array(uuidId('photo ID')).min(1, 'photoIds must not be empty'),
}).strict();

// ── Shop Photo Params ──

export const ShopPhotoParams = z.object({
  shopId: uuidId('shop ID'),
  photoId: uuidId('photo ID'),
});

// ── Type exports ──

export type ShopPhotoUploadUrlInput = z.infer<typeof ShopPhotoUploadUrlRequest>;
export type CreateShopPhotoInput = z.infer<typeof CreateShopPhotoRequest>;
export type UpdateShopPhotoInput = z.infer<typeof UpdateShopPhotoRequest>;
export type ReorderShopPhotosInput = z.infer<typeof ReorderShopPhotosRequest>;
export type ShopPhotoParamsInput = z.infer<typeof ShopPhotoParams>;
