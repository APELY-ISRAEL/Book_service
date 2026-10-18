import type { InferSelectModel } from 'drizzle-orm';
import { shops } from '../db/schema.js';

export type ShopEntity = InferSelectModel<typeof shops>;