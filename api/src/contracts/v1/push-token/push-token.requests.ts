import { z } from 'zod';
import { DevicePlatformSchema } from './push-token.responses.js';

// One row per device. Registering an existing token moves it to the caller
// and refreshes `lastUsedAt` (upsert on `token`).

const pushTokenField = z.string().trim().min(1, 'Token is required').max(512);

// ── Register Push Token Request ──

export const RegisterPushTokenRequest = z.object({
  token: pushTokenField,
  platform: DevicePlatformSchema,
}).strict();

// ── Unregister Push Token Request ──
// Called on logout so the device stops receiving the user's notifications.

export const UnregisterPushTokenRequest = z.object({
  token: pushTokenField,
}).strict();

// ── Type exports ──

export type RegisterPushTokenInput = z.infer<typeof RegisterPushTokenRequest>;
export type UnregisterPushTokenInput = z.infer<typeof UnregisterPushTokenRequest>;
