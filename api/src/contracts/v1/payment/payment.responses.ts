import { z } from 'zod';
import { paginated } from '../shared/pagination.js';

// ── Enums ──

export const PaymentMethodSchema = z.enum(['cash', 'card', 'mobile', 'transfer']);
export type PaymentMethodType = z.infer<typeof PaymentMethodSchema>;

export const PaymentSourceSchema = z.enum(['reservation', 'walk-in']);
export type PaymentSourceType = z.infer<typeof PaymentSourceSchema>;

// ── Payment Response ──

export const PaymentResponse = z.object({
  id: z.string().uuid(),
  shopId: z.string().uuid(),
  bookingId: z.string().uuid().nullable(),
  staffId: z.string().uuid().nullable(),
  serviceId: z.string().uuid().nullable(),
  clientName: z.string(),
  amount: z.number(),
  method: PaymentMethodSchema,
  source: PaymentSourceSchema,
  paidAt: z.string().datetime(),
  createdAt: z.string().datetime(),
});

// ── Paginated Payments Response ──

export const PaginatedPaymentsResponse = paginated(PaymentResponse);

// ── Payment Summary Response ──
// Totals over a period (« Caisse » page): overall, per method and per professional.

const methodTotals = z.object({
  cash: z.number(),
  card: z.number(),
  mobile: z.number(),
  transfer: z.number(),
});

export const PaymentSummaryResponse = z.object({
  from: z.string().datetime({ offset: true }),
  to: z.string().datetime({ offset: true }),
  currency: z.string(),
  total: z.number(),
  count: z.number().int(),
  averageTicket: z.number(),
  byMethod: methodTotals,
  byStaff: z.array(z.object({
    staffId: z.string().uuid().nullable(),
    name: z.string().nullable(),
    total: z.number(),
    count: z.number().int(),
  })),
});

// ── Type exports ──

export type PaymentResponseType = z.infer<typeof PaymentResponse>;
export type PaginatedPaymentsResponseType = z.infer<typeof PaginatedPaymentsResponse>;
export type PaymentSummaryResponseType = z.infer<typeof PaymentSummaryResponse>;
