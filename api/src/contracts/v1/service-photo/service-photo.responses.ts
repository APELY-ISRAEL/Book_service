import { z } from 'zod';
import { photoUploadUrlResponse } from '../shared/upload.js';

// ── Signed upload URL ──

export const ServicePhotoUploadUrlResponse = photoUploadUrlResponse;

// ── Service Photo Response ──
// `objectKey` stays server-side; the route exposes a short-lived signed `url`.

export const ServicePhotoResponse = z.object({
  id: z.string().uuid(),
  serviceId: z.string().uuid(),
  url: z.string().url(),
  caption: z.string().nullable(),
  position: z.number().int(),
  createdAt: z.string().datetime(),
});

// ── Service Photo List Response ──

export const ServicePhotoListResponse = z.array(ServicePhotoResponse);

// ── Type exports ──

export type ServicePhotoUploadUrlResponseType = z.infer<typeof ServicePhotoUploadUrlResponse>;
export type ServicePhotoResponseType = z.infer<typeof ServicePhotoResponse>;
export type ServicePhotoListResponseType = z.infer<typeof ServicePhotoListResponse>;
