import { z } from 'zod';
import { booleanQuery, uuidId } from '../shared/fields.js';
import { paginationQueryShape } from '../shared/pagination.js';
import { NotificationTypeSchema } from './notification.responses.js';

// Notifications are created server-side (reservation events, etc.): clients
// only list them and mark them as read.

// ── Notification ID Param ──

export const NotificationIdParam = z.object({
  id: uuidId('notification ID'),
});

// ── Notification List Query ──

export const NotificationListQuery = z.object({
  ...paginationQueryShape,
  isRead: booleanQuery.optional(),
  type: NotificationTypeSchema.optional(),
});

// ── Mark Notifications Read Request ──
// Omit `ids` to mark all of the user's notifications as read.

export const MarkNotificationsReadRequest = z.object({
  ids: z.array(uuidId('notification ID')).min(1).optional(),
}).strict();

// ── Type exports ──

export type NotificationIdParamInput = z.infer<typeof NotificationIdParam>;
export type NotificationListQueryInput = z.infer<typeof NotificationListQuery>;
export type MarkNotificationsReadInput = z.infer<typeof MarkNotificationsReadRequest>;
