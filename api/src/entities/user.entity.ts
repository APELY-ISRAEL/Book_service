import type { InferSelectModel } from 'drizzle-orm';
import { users } from '../db/schema.js';

export type UserEntity = InferSelectModel<typeof users>;