import { z } from 'zod';
import { datetimeField, optionalText, uuidId } from '../shared/fields.js';
import { paginationQueryShape } from '../shared/pagination.js';
import { BookingStatusSchema } from './booking.responses.js';

// ── Create Booking Request ──
// `customerId` comes from the authenticated CLIENT. `endAt` (startAt + service
// duration) and `priceAtBooking` (service price) are computed server-side.

export const CreateBookingRequest = z.object({
  serviceId: uuidId('service ID'),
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

// ── Booking ID Param ──

export const BookingIdParam = z.object({
  id: uuidId('booking ID'),
});

// ── Booking List Query ──

export const BookingListQuery = z.object({
  ...paginationQueryShape,
  status: BookingStatusSchema.optional(),
  serviceId: uuidId('service ID').optional(),
  shopId: uuidId('shop ID').optional(),
  from: datetimeField.optional(),
  to: datetimeField.optional(),
});

// ── Type exports ──

export type CreateBookingInput = z.infer<typeof CreateBookingRequest>;
export type UpdateBookingStatusInput = z.infer<typeof UpdateBookingStatusRequest>;
export type BookingIdParamInput = z.infer<typeof BookingIdParam>;
export type BookingListQueryInput = z.infer<typeof BookingListQuery>;
