import { z } from 'zod';

// ── Device Platform ──

export const DevicePlatformSchema = z.enum(['ios', 'android']);
export type DevicePlatformType = z.infer<typeof DevicePlatformSchema>;

// ── Push Token Response ──

export const PushTokenResponse = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  token: z.string(),
  platform: DevicePlatformSchema,
  lastUsedAt: z.string().datetime(),
  createdAt: z.string().datetime(),
});

// ── Type exports ──

export type PushTokenResponseType = z.infer<typeof PushTokenResponse>;
