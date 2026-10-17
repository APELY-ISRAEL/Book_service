import type { InferSelectModel } from 'drizzle-orm';
import { categories } from '../db/schema.js';

export type CategorieEntity = InferSelectModel<typeof categories>;