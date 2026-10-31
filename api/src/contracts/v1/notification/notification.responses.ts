import { z } from 'zod';
import { paginated } from '../shared/pagination.js';

// ── Notification Type ──

export const NotificationTypeSchema = z.enum([
  'general',
  'booking_created',
  'booking_confirmed',
  'booking_rejected',
  'booking_cancelled',
  'booking_reminder',
  'slot_released',
  'subscription',
]);
export type NotificationTypeType = z.infer<typeof NotificationTypeSchema>;

// ── Notification Response ──
// Recipient: a user (`userId`) or an admin (`adminId`), never both.

export const NotificationResponse = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid().nullable(),
  adminId: z.string().uuid().nullable(),
  bookingId: z.string().uuid().nullable(),
  type: NotificationTypeSchema,
  title: z.string(),
  message: z.string(),
  /* Page to open on click (web), e.g. `/reservations`. */
  link: z.string().nullable(),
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
