import type { InferSelectModel } from 'drizzle-orm';
import { platformSettings } from '../db/schema.js';

export type PlatformSettingsEntity = InferSelectModel<typeof platformSettings>;