import type { InferSelectModel } from 'drizzle-orm';
import { disponibilites } from '../db/schema.js';

export type DisponibiliteEntity = InferSelectModel<typeof disponibilites>;
export type DayOfWeek = DisponibiliteEntity['dayOfWeek'];