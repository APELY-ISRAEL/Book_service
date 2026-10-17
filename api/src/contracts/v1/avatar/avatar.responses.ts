import { z } from 'zod';


/* Signed URL a client uses to PUT the avatar directly to storage. */
export const AvatarUploadUrlResponse = z.object({
  objectKey: z.string(),
  uploadUrl: z.string().url(),
  expiresIn: z.number().int(),
});

/* The principal's avatar, with a short-lived signed `avatarUrl` for viewing. */
export const AvatarResponse = z.object({
  avatarUrl: z.string().url().nullable(),
});

export type AvatarUploadUrlResponseType = z.infer<typeof AvatarUploadUrlResponse>;
export type AvatarResponseType = z.infer<typeof AvatarResponse>;