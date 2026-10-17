import type { InferSelectModel } from 'drizzle-orm';
import { reservations } from '../db/schema.js';

export type ReservationEntity = InferSelectModel<typeof reservations>;
export type ReservationStatus = ReservationEntity['status'];