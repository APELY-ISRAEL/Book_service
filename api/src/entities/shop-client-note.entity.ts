import type { InferSelectModel } from 'drizzle-orm';
import { shopClientNotes } from '../db/schema.js';

export type ShopClientNoteEntity = InferSelectModel<typeof shopClientNotes>;