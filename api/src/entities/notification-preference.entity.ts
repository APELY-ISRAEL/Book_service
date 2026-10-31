import type { InferSelectModel } from 'drizzle-orm';
import { notificationPreferences } from '../db/schema.js';

export type NotificationPreferenceEntity = InferSelectModel<typeof notificationPreferences>;
export type NotificationChannel = NotificationPreferenceEntity['channel'];