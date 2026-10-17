import type { InferSelectModel } from 'drizzle-orm';
import { photosServices } from '../db/schema.js';

export type ServicePhotoEntity = InferSelectModel<typeof photosServices>;