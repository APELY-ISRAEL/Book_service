import type { InferSelectModel } from 'drizzle-orm';
import { favoris } from '../db/schema.js';

export type FavorisEntity = InferSelectModel<typeof favoris>;