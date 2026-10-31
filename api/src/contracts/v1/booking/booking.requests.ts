import { z } from 'zod';
import { datetimeField, optionalText, uuidId } from '../shared/fields.js';
import { paginationQueryShape } from '../shared/pagination.js';
import { BookingStatusSchema } from './booking.responses.js';

// ── Create Booking Request ──
// `customerId` comes from the authenticated CLIENT. `endAt` (startAt + service
// duration) and `priceAtBooking` (service price) are computed server-side.
// Without `staffId`, the first available professional is assigned.

export const CreateBookingRequest = z.object({
  serviceId: uuidId('service ID'),
  staffId: uuidId('staff member ID').optional(),
  startAt: datetimeField.refine((value) => new Date(value).getTime() > Date.now(), {
    message: 'startAt must be in the future',
  }),
  comment: optionalText(1000).optional(),
}).strict();

// ── Update Booking Status Request ──
// PENDING is the initial state only and can't be set back. Allowed transitions
// (owner: ACCEPTED/REJECTED/COMPLETED, customer: CANCELLED) are enforced by the route.

export const UpdateBookingStatusRequest = z.object({
  status: BookingStatusSchema.exclude(['PENDING']),
}).strict();

// ── Reschedule Booking Request ──
// Customer or owner moves the booking; `endAt` is recomputed server-side.

export const RescheduleBookingRequest = z.object({
  startAt: datetimeField.refine((value) => new Date(value).getTime() > Date.now(), {
    message: 'startAt must be in the future',
  }),
  staffId: uuidId('staff member ID').nullable().optional(),
}).strict();

// ── Booking ID Param ──
// Also used by POST /bookings/:id/confirm-presence (no body).

export const BookingIdParam = z.object({
  id: uuidId('booking ID'),
});

// ── Booking List Query ──

export const BookingListQuery = z.object({
  ...paginationQueryShape,
  status: BookingStatusSchema.optional(),
  serviceId: uuidId('service ID').optional(),
  shopId: uuidId('shop ID').optional(),
  staffId: uuidId('staff member ID').optional(),
  from: datetimeField.optional(),
  to: datetimeField.optional(),
});

// ── Type exports ──

export type CreateBookingInput = z.infer<typeof CreateBookingRequest>;
export type UpdateBookingStatusInput = z.infer<typeof UpdateBookingStatusRequest>;
export type RescheduleBookingInput = z.infer<typeof RescheduleBookingRequest>;
export type BookingIdParamInput = z.infer<typeof BookingIdParam>;
export type BookingListQueryInput = z.infer<typeof BookingListQuery>;
