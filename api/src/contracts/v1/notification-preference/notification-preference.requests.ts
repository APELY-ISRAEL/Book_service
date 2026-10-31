import { z } from 'zod';
import { NotificationChannelSchema } from './notification-preference.responses.js';

// ── Update Notification Preferences Request ──
// /me/notification-preferences — only the listed channels change.

export const UpdateNotificationPreferencesRequest = z.object({
  preferences: z.array(z.object({
    channel: NotificationChannelSchema,
    enabled: z.boolean(),
  }).strict()).min(1, 'At least one preference is required'),
}).strict().superRefine((value, ctx) => {
  const channels = value.preferences.map((preference) => preference.channel);
  if (new Set(channels).size !== channels.length) {
    ctx.addIssue({ code: 'custom', path: ['preferences'], message: 'Each channel can only appear once' });
  }
});

// ── Type exports ──

export type UpdateNotificationPreferencesInput = z.infer<typeof UpdateNotificationPreferencesRequest>;
