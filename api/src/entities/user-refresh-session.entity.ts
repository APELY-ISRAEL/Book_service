import type { InferSelectModel } from 'drizzle-orm';
import { sessionsRefresh } from '../db/schema.js';

export type UserRefreshSessionEntity = InferSelectModel<typeof sessionsRefresh>;