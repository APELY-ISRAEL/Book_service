import type { InferSelectModel } from 'drizzle-orm';
import { adminSessions } from '../db/schema.js';

export type AdminSessionEntity = InferSelectModel<typeof adminSessions>;