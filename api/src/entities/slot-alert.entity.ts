import type { InferSelectModel } from 'drizzle-orm';
import { slotAlerts } from '../db/schema.js';

export type SlotAlertEntity = InferSelectModel<typeof slotAlerts>;