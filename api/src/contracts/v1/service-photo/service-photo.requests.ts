import { z } from 'zod';
import { optionalText, uuidId } from '../shared/fields.js';
import { photoUploadUrlRequest } from '../shared/upload.js';

// ── Step 1: ask for a signed upload URL ──

export const ServicePhotoUploadUrlRequest = photoUploadUrlRequest;

// ── Step 3: register the uploaded object as a service photo ──

export const CreateServicePhotoRequest = z.object({
  objectKey: z.string().min(1, 'objectKey is required'),
  caption: optionalText(255).optional(),
  position: z.number().int().nonnegative().optional(),
}).strict();

// ── Update Service Photo Request ──

export const UpdateServicePhotoRequest = z.object({
  caption: optionalText(255).nullable(),
  position: z.number().int().nonnegative(),
}).partial().strict();

// ── Reorder Service Photos Request ──
// Full ordered list of the service's photo IDs; index = new position.

export const ReorderServicePhotosRequest = z.object({
  photoIds: z.array(uuidId('photo ID')).min(1, 'photoIds must not be empty'),
}).strict();

// ── Service Photo Params ──

export const ServicePhotoParams = z.object({
  serviceId: uuidId('service ID'),
  photoId: uuidId('photo ID'),
});

// ── Type exports ──

export type ServicePhotoUploadUrlInput = z.infer<typeof ServicePhotoUploadUrlRequest>;
export type CreateServicePhotoInput = z.infer<typeof CreateServicePhotoRequest>;
export type UpdateServicePhotoInput = z.infer<typeof UpdateServicePhotoRequest>;
export type ReorderServicePhotosInput = z.infer<typeof ReorderServicePhotosRequest>;
export type ServicePhotoParamsInput = z.infer<typeof ServicePhotoParams>;
