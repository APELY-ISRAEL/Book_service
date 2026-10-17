import type { InferSelectModel } from 'drizzle-orm';
import { admins } from '../db/schema.js';

/**
 * Admin entity — the single source of truth for the admin DB row shape.
 * Version-less: migrations handle schema evolution.
 */
export type AdminEntity = InferSelectModel<typeof admins>;