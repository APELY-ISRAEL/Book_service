import type { InferSelectModel } from 'drizzle-orm';
import { boutiques } from '../db/schema.js';

export type BoutiqueEntity = InferSelectModel<typeof boutiques>;