import { z } from 'zod';
import { datetimeField, uuidId } from '../shared/fields.js';
import { paginationQueryShape } from '../shared/pagination.js';
import { BookingStatusSchema } from '../booking/booking.responses.js';

// Routes nested under /shops/:shopId (ShopRouteParam); the route checks the
// caller owns the shop or is one of its staff.

// ── Agenda Query ──

export const AgendaQuery = z.object({
  from: datetimeField,
  to: datetimeField,
  staffId: uuidId('staff member ID').optional(),
  status: BookingStatusSchema.optional(),
}).superRefine((value, ctx) => {
  if (new Date(value.to).getTime() <= new Date(value.from).getTime()) {
    ctx.addIssue({ code: 'custom', path: ['to'], message: 'to must be after from' });
  }
});

// ── Shop Client List Query ──

export const ShopClientListQuery = z.object({
  ...paginationQueryShape,
  search: z.string().trim().optional(),
  sort: z.enum(['lastVisit', 'visits', 'spent', 'name']).default('lastVisit'),
});

// ── Owner Dashboard Query ──
// Defaults to today in the shop's time zone.

export const OwnerDashboardQuery = z.object({
  shopId: uuidId('shop ID').optional(),
});

// ── Type exports ──

export type AgendaQueryInput = z.infer<typeof AgendaQuery>;
export type ShopClientListQueryInput = z.infer<typeof ShopClientListQuery>;
export type OwnerDashboardQueryInput = z.infer<typeof OwnerDashboardQuery>;
