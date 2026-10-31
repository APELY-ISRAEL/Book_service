import type { InferSelectModel } from 'drizzle-orm';
import { pushTokens } from '../db/schema.js';

export type PushTokenEntity = InferSelectModel<typeof pushTokens>;
export type DevicePlatform = PushTokenEntity['platform'];