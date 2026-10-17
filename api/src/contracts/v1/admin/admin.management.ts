import { z } from 'zod';

// ── Admin platform-management contracts (stats, users, events) ──
//
// Admin-facing projections of platform data, served under /admin/* behind the
// admin auth guard. These are deliberately thin, dashboard-oriented shapes —
// distinct from the host-facing event/user contracts.

// ── Platform stats (dashboard) ──

export const PlatformStatsResponse = z.object({
  totalUsers: z.number().int(),
  totalEvents: z.number().int(),
  totalRsvps: z.number().int(),
  eventsByStatus: z.object({
    draft: z.number().int(),
    published: z.number().int(),
    in_progress: z.number().int(),
    ended: z.number().int(),
    cancelled: z.number().int(),
  }),
  recentSignups: z.number().int(),
  activeEventsToday: z.number().int(),
});

// ── Users (admin view) ──

export const AdminUserResponse = z.object({
  id: z.string().uuid(),
  name: z.string(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  isActive: z.boolean(),
  createdAt: z.string().datetime(),
});

export const PaginatedUsersResponse = z.object({
  data: z.array(AdminUserResponse),
  total: z.number().int(),
  page: z.number().int(),
  limit: z.number().int(),
});

// ── Events (admin view) ──

// const AdminEventLocation = z.object({
//   name: z.string(),
//   address: z.string().nullable(),
//   city: z.string().nullable(),
// });

// const AdminEventDetailLocation = AdminEventLocation.extend({
//   directionsNote: z.string().nullable(),
//   coordinates: z.object({ lat: z.number(), lng: z.number() }).nullable(),
// });

// const AdminEventHost = z
//   .object({
//     id: z.string().uuid(),
//     name: z.string(),
//     email: z.string().nullable(),
//   })
//   .nullable();

// const AdminEventRsvps = z.object({
//   total: z.number().int(),
//   attending: z.number().int(),
//   maybe: z.number().int(),
//   notAttending: z.number().int(),
//   checkedIn: z.number().int(),
// });

// export const AdminEventListItem = z.object({
//   id: z.string().uuid(),
//   name: z.string(),
//   type: z.string(),
//   status: EventStatusSchema,
//   date: z.string().datetime(),
//   location: AdminEventLocation,
//   createdAt: z.string().datetime(),
// });


// export const PaginatedEventsResponse = z.object({
//   data: z.array(AdminEventListItem),
//   total: z.number().int(),
//   page: z.number().int(),
//   limit: z.number().int(),
// });



// ── Type exports ──

export type PlatformStatsResponseType = z.infer<typeof PlatformStatsResponse>;
export type AdminUserResponseType = z.infer<typeof AdminUserResponse>;
export type PaginatedUsersResponseType = z.infer<typeof PaginatedUsersResponse>;
