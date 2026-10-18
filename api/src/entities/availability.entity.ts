import type { InferSelectModel } from 'drizzle-orm';
import { availabilitys } from '../db/schema.js';

export type AvailabilityEntity = InferSelectModel<typeof availabilitys>;
export type DayOfWeek = AvailabilityEntity['dayOfWeek'];