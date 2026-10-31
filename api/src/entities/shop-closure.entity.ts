import type { InferSelectModel } from 'drizzle-orm';
import { shopClosures } from '../db/schema.js';

export type ShopClosureEntity = InferSelectModel<typeof shopClosures>;