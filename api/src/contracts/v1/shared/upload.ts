import { z } from 'zod';
import { imageContentType } from './fields.js';

// ── Signed upload (photos) ──
// Same 3-step flow as the avatar: ask for a signed URL, PUT the file to storage,
// then register the uploaded objectKey.

export const photoUploadUrlRequest = z.object({
  contentType: imageContentType,
  sizeBytes: z.number().int().positive('sizeBytes must be positive').max(10 * 1024 * 1024, 'File must be 10 MB or less'),
}).strict();

export const photoUploadUrlResponse = z.object({
  objectKey: z.string(),
  uploadUrl: z.string().url(),
  expiresIn: z.number().int(),
});
