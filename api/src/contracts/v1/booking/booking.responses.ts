import { z } from 'zod';
import { paginated } from '../shared/pagination.js';

// ── Booking Status ──

export const BookingStatusSchema = z.enum([
  'PENDING',
  'ACCEPTED',
  'REJECTED',
  'CANCELLED',
  'COMPLETED',
]);
export type BookingStatusType = z.infer<typeof BookingStatusSchema>;

// ── Booking Response ──

export const BookingResponse = z.object({
  id: z.string().uuid(),
  customerId: z.string().uuid(),
  serviceId: z.string().uuid(),
  /* null = no preference, first available professional. */
  staffId: z.string().uuid().nullable(),
  startAt: z.string().datetime(),
  endAt: z.string().datetime(),
  priceAtBooking: z.number(),
  status: BookingStatusSchema,
  comment: z.string().nullable(),
  /* « Confirmer ma présence » from the day-before reminder. */
  presenceConfirmedAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

// ── Paginated Bookings Response ──

export const PaginatedBookingsResponse = paginated(BookingResponse);

// ── Type exports ──

export type BookingResponseType = z.infer<typeof BookingResponse>;
export type PaginatedBookingsResponseType = z.infer<typeof PaginatedBookingsResponse>;
