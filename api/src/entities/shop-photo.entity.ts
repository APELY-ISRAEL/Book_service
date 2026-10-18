import type { InferSelectModel } from 'drizzle-orm';
import { photosshops } from '../db/schema.js';

export type ShopPhotoEntity = InferSelectModel<typeof photosshops>;