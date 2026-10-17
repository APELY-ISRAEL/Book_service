import type { InferSelectModel } from 'drizzle-orm';
import { notifications } from '../db/schema.js';

export type NotificationEntity = InferSelectModel<typeof notifications>;