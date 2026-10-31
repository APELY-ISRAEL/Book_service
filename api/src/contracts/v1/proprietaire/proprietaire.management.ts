import { z } from 'zod';
import { AgendaBookingResponse } from './proprietaire.responses.js';

// ── Owner dashboard contracts ──
//
// « Tableau de bord » of the owner web app (/owner/dashboard). Aggregates over
// all the owner's shops, or one with `shopId`. Thin, dashboard-oriented shapes,
// like admin.management.ts on the platform side.

export const OwnerDashboardResponse = z.object({
  currency: z.string(),
  today: z.object({
    bookings: z.number().int(),
    pending: z.number().int(),
    revenue: z.number(),
    /* Booked minutes / open minutes, 0..1. */
    occupancyRate: z.number().min(0).max(1),
  }),
  month: z.object({
    bookings: z.number().int(),
    revenue: z.number(),
    newClients: z.number().int(),
    cancellations: z.number().int(),
  }),
  averageRating: z.number().min(1).max(5).nullable(),
  totalReviews: z.number().int(),
  /* Next bookings, soonest first. */
  upcoming: z.array(AgendaBookingResponse),
});

// ── Onboarding checklist ──
// What the owner still has to set up before taking bookings.

export const OwnerSetupStatusResponse = z.object({
  hasShop: z.boolean(),
  hasOpeningHours: z.boolean(),
  hasServices: z.boolean(),
  hasSubscription: z.boolean(),
  isComplete: z.boolean(),
});

// ── Type exports ──

export type OwnerDashboardResponseType = z.infer<typeof OwnerDashboardResponse>;
export type OwnerSetupStatusResponseType = z.infer<typeof OwnerSetupStatusResponse>;
