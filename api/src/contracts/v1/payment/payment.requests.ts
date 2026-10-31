import { z } from 'zod';
import { datetimeField, priceField, uuidId } from '../shared/fields.js';
import { paginationQueryShape } from '../shared/pagination.js';
import { PaymentMethodSchema, PaymentSourceSchema } from './payment.responses.js';

// ── Create Payment Request ──
// /shops/:shopId/payments. `source` is computed server-side: `reservation`
// when `bookingId` is set, `walk-in` otherwise. With a booking, `clientName`,
// `serviceId`, `staffId` and `amount` default to the booking's values.

export const CreatePaymentRequest = z.object({
  bookingId: uuidId('reservation ID').optional(),
  staffId: uuidId('staff member ID').optional(),
  serviceId: uuidId('service ID').optional(),
  clientName: z.string().trim().min(2, 'Client name must be at least 2 characters').max(100).optional(),
  amount: priceField.optional(),
  method: PaymentMethodSchema,
  paidAt: datetimeField.optional(),
}).strict().superRefine((value, ctx) => {
  if (value.bookingId) return;
  if (!value.clientName) {
    ctx.addIssue({ code: 'custom', path: ['clientName'], message: 'clientName is required for a walk-in client' });
  }
  if (value.amount === undefined) {
    ctx.addIssue({ code: 'custom', path: ['amount'], message: 'amount is required for a walk-in client' });
  }
});

// ── Update Payment Request ──
// Fix a mistaken entry; the booking link can't change.

export const UpdatePaymentRequest = z.object({
  staffId: uuidId('staff member ID').nullable(),
  serviceId: uuidId('service ID').nullable(),
  clientName: z.string().trim().min(2).max(100),
  amount: priceField,
  method: PaymentMethodSchema,
  paidAt: datetimeField,
}).partial().strict();

// ── Payment ID Param ──

export const PaymentIdParam = z.object({
  id: uuidId('payment ID'),
});

// ── Payment List Query ──

export const PaymentListQuery = z.object({
  ...paginationQueryShape,
  from: datetimeField.optional(),
  to: datetimeField.optional(),
  method: PaymentMethodSchema.optional(),
  source: PaymentSourceSchema.optional(),
  staffId: uuidId('staff member ID').optional(),
});

// ── Payment Summary Query ──

export const PaymentSummaryQuery = z.object({
  from: datetimeField,
  to: datetimeField,
});

// ── Type exports ──

export type CreatePaymentInput = z.infer<typeof CreatePaymentRequest>;
export type UpdatePaymentInput = z.infer<typeof UpdatePaymentRequest>;
export type PaymentIdParamInput = z.infer<typeof PaymentIdParam>;
export type PaymentListQueryInput = z.infer<typeof PaymentListQuery>;
export type PaymentSummaryQueryInput = z.infer<typeof PaymentSummaryQuery>;
