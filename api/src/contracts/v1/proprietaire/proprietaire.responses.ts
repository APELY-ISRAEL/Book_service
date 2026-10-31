import { z } from 'zod';
import { paginated } from '../shared/pagination.js';
import { BookingResponse } from '../booking/booking.responses.js';

// ── Owner-side projections ──
// Views of a shop's data that only its PROPRIETAIRE (or staff) sees. They
// join several tables, so the routes build them (no raw entity).

// ── Agenda Booking Response ──
// A booking with what the agenda displays: client, service and professional.

export const AgendaBookingResponse = BookingResponse.extend({
  customer: z.object({
    id: z.string().uuid(),
    firstName: z.string(),
    lastName: z.string(),
    phone: z.string().nullable(),
    avatarUrl: z.string().url().nullable().optional(),
  }),
  service: z.object({
    id: z.string().uuid(),
    name: z.string(),
    durationMinutes: z.number().int(),
  }),
  staff: z.object({
    id: z.string().uuid(),
    name: z.string(),
    color: z.string(),
  }).nullable(),
});

export const AgendaResponse = z.object({
  from: z.string().datetime({ offset: true }),
  to: z.string().datetime({ offset: true }),
  bookings: z.array(AgendaBookingResponse),
  closures: z.array(z.object({
    id: z.string().uuid(),
    fromDate: z.string(),
    toDate: z.string(),
    reason: z.string().nullable(),
  })),
});

// ── Shop Client Response ──
// A client who booked at least once in the shop (« Clients » page).

export const ShopClientResponse = z.object({
  userId: z.string().uuid(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email().nullable(),
  phone: z.string().nullable(),
  avatarUrl: z.string().url().nullable().optional(),
  visitsCount: z.number().int(),
  cancelledCount: z.number().int(),
  totalSpent: z.number(),
  lastVisitAt: z.string().datetime().nullable(),
  nextBookingAt: z.string().datetime().nullable(),
  note: z.string().nullable(),
});

export const PaginatedShopClientsResponse = paginated(ShopClientResponse);

// ── Shop Client Detail Response ──

export const ShopClientDetailResponse = ShopClientResponse.extend({
  bookings: z.array(AgendaBookingResponse),
});

// ── Type exports ──

export type AgendaBookingResponseType = z.infer<typeof AgendaBookingResponse>;
export type AgendaResponseType = z.infer<typeof AgendaResponse>;
export type ShopClientResponseType = z.infer<typeof ShopClientResponse>;
export type PaginatedShopClientsResponseType = z.infer<typeof PaginatedShopClientsResponse>;
export type ShopClientDetailResponseType = z.infer<typeof ShopClientDetailResponse>;
