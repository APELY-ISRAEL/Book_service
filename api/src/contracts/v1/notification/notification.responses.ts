import { z } from 'zod';
import { paginated } from '../shared/pagination.js';

// ── Notification Response ──

export const NotificationResponse = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  bookingId: z.string().uuid().nullable(),
  title: z.string(),
  message: z.string(),
  isRead: z.boolean(),
  createdAt: z.string().datetime(),
});

// ── Paginated Notifications Response ──

export const PaginatedNotificationsResponse = paginated(NotificationResponse);

// ── Unread Count Response ──

export const UnreadNotificationsCountResponse = z.object({
  count: z.number().int(),
});

// ── Type exports ──

export type NotificationResponseType = z.infer<typeof NotificationResponse>;
export type PaginatedNotificationsResponseType = z.infer<typeof PaginatedNotificationsResponse>;
export type UnreadNotificationsCountResponseType = z.infer<typeof UnreadNotificationsCountResponse>;
