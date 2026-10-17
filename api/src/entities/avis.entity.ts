import type { InferSelectModel } from 'drizzle-orm';
import { avis } from '../db/schema.js';

export type AvisEntity = InferSelectModel<typeof avis>;