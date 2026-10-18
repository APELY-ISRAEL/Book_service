import type { InferSelectModel } from 'drizzle-orm';
import { bookings } from '../db/schema.js';

export type BookingEntity = InferSelectModel<typeof bookings>;
export type BookingStatus = BookingEntity['status'];