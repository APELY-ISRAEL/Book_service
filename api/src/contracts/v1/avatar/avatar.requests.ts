import { z } from 'zod';



/** Step 1: ask for a signed upload URL. */
export const AvatarUploadUrlRequest = z.object({
    contentType: z.string().min(1, 'contentType is required'),
    sizeBytes: z.number().int().positive('sizeBytes must be positive'),
  }).strict();

/** Step 3: set the uploaded object as the principal's avatar. */
export const SetAvatarRequest = z.object({
    objectKey: z.string().min(1, 'objectKey is required'),
  }).strict();

export type AvatarUploadUrlInput = z.infer<typeof AvatarUploadUrlRequest>;
export type SetAvatarInput = z.infer<typeof SetAvatarRequest>;