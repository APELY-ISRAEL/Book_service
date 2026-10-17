import type { InferSelectModel } from 'drizzle-orm';
import { services } from '../db/schema.js';

export type ServiceEntity = InferSelectModel<typeof services>;