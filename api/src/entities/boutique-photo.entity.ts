import type { InferSelectModel } from 'drizzle-orm';
import { photosBoutiques } from '../db/schema.js';

export type BoutiquePhotoEntity = InferSelectModel<typeof photosBoutiques>;