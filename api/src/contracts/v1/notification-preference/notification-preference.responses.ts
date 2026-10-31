import { z } from 'zod';

// ── Notification Channel ──

export const NotificationChannelSchema = z.enum(['push', 'sms', 'email', 'waitlist']);
export type NotificationChannelType = z.infer<typeof NotificationChannelSchema>;

// ── Notification Preference Response ──
// Always one entry per channel: a channel without a row is enabled
// (`updatedAt` null).

export const NotificationPreferenceResponse = z.object({
  channel: NotificationChannelSchema,
  enabled: z.boolean(),
  updatedAt: z.string().datetime().nullable(),
});

// ── Notification Preference List Response ──

export const NotificationPreferenceListResponse = z.array(NotificationPreferenceResponse);

// ── Type exports ──

export type NotificationPreferenceResponseType = z.infer<typeof NotificationPreferenceResponse>;
export type NotificationPreferenceListResponseType = z.infer<typeof NotificationPreferenceListResponse>;
