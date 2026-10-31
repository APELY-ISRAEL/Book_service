import type { InferSelectModel } from 'drizzle-orm';
import { shopSettings } from '../db/schema.js';

export type ShopSettingsEntity = InferSelectModel<typeof shopSettings>;