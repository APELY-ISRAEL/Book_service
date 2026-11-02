import { BookingStatusSchema } from '../booking/booking.responses.js';
import { z } from 'zod';
import { booleanQuery, optionalText } from '../shared/fields.js';
import { paginationQueryShape, paginated } from '../shared/pagination.js';
import { ShopResponse, ShopStatusSchema } from '../shop/shop.responses.js';
import { AvisResponse, ModerationStatusSchema } from '../avis/avis.responses.js';
import { SubscriptionResponse, SubscriptionPlanSchema, SubscriptionStatusSchema } from '../subscription/subscription.responses.js';
import { OnboardingStepSchema } from '../owner-profile/owner-profile.responses.js';

// ── Admin platform-management contracts (stats, users) ──
//
// Admin-facing projections of platform data, served under /admin/* behind the
// admin auth guard. These are deliberately thin, dashboard-oriented shapes —
// distinct from the user-facing contracts.

// ── Platform stats (dashboard) ──

export const PlatformStatsResponse = z.object({
  totalUsers: z.number().int(),
  totalShops: z.number().int(),
  totalBookings: z.number().int(),
  bookingsByStatus: z.object({
    PENDING: z.number().int(),
    ACCEPTED: z.number().int(),
    REJECTED: z.number().int(),
    CANCELLED: z.number().int(),
    COMPLETED: z.number().int(),
  }),
  /** Users created in the last 7 days. */
  recentSignups: z.number().int(),
  /** Bookings starting today (server day). */
  bookingsToday: z.number().int(),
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

// ── Update user status (activate / deactivate) ──

export const UpdateUserStatusRequest = z.object({
  isActive: z.boolean(),
}).strict();

// ── Shops (admin view) ──

export const AdminShopListQuery = z.object({
  ...paginationQueryShape,
  search: z.string().trim().optional(),
  status: ShopStatusSchema.optional(),
  isVerified: booleanQuery.optional(),
});

export const AdminShopResponse = ShopResponse.extend({
  ownerName: z.string(),
  ownerEmail: z.string().email(),
  categoryName: z.string(),
  bookingsCount: z.number().int(),
});

export const PaginatedAdminShopsResponse = paginated(AdminShopResponse);

/* Validate (`active`) or suspend a shop; written to the audit log. */
export const UpdateShopStatusRequest = z.object({
  status: ShopStatusSchema,
  reason: optionalText(500).optional(),
}).strict();

export const UpdateShopVerificationRequest = z.object({
  isVerified: z.boolean(),
}).strict();

// ── Bookings (admin view, read only: each shop manages its own; prices stay with the shop) ──

export const AdminBookingListQuery = z.object({
  ...paginationQueryShape,
  search: z.string().trim().optional(),
  status: BookingStatusSchema.optional(),
});

export const AdminBookingResponse = z.object({
  id: z.string().uuid(),
  clientName: z.string(),
  shopName: z.string(),
  serviceName: z.string(),
  startAt: z.string().datetime(),
  status: BookingStatusSchema,
});

export const PaginatedAdminBookingsResponse = paginated(AdminBookingResponse);

// ── Owners (admin view) ──

export const AdminOwnerResponse = AdminUserResponse.extend({
  companyName: z.string().nullable(),
  onboardingStep: OnboardingStepSchema,
  shopsCount: z.number().int(),
  subscription: SubscriptionResponse.nullable(),
});

export const PaginatedAdminOwnersResponse = paginated(AdminOwnerResponse);

export const AdminOwnerListQuery = z.object({
  ...paginationQueryShape,
  search: z.string().trim().optional(),
  onboardingStep: OnboardingStepSchema.optional(),
});

// ── Reviews moderation ──

export const AdminAvisListQuery = z.object({
  ...paginationQueryShape,
  moderationStatus: ModerationStatusSchema.default('reported'),
  shopId: z.string().uuid().optional(),
});

export const AdminAvisResponse = AvisResponse.extend({
  shopId: z.string().uuid(),
  shopName: z.string(),
  customerName: z.string(),
});

export const PaginatedAdminAvisResponse = paginated(AdminAvisResponse);

/* Admin decision on a reported review. */
export const ModerateAvisRequest = z.object({
  decision: ModerationStatusSchema.exclude(['reported']),
}).strict();

// ── Subscriptions (admin view) ──

export const AdminSubscriptionListQuery = z.object({
  ...paginationQueryShape,
  plan: SubscriptionPlanSchema.optional(),
  status: SubscriptionStatusSchema.optional(),
});

export const AdminSubscriptionResponse = SubscriptionResponse.extend({
  ownerName: z.string(),
  ownerEmail: z.string().email(),
});

export const PaginatedAdminSubscriptionsResponse = paginated(AdminSubscriptionResponse);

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
export type UpdateUserStatusInput = z.infer<typeof UpdateUserStatusRequest>;
export type AdminShopListQueryInput = z.infer<typeof AdminShopListQuery>;
export type AdminShopResponseType = z.infer<typeof AdminShopResponse>;
export type PaginatedAdminShopsResponseType = z.infer<typeof PaginatedAdminShopsResponse>;
export type UpdateShopStatusInput = z.infer<typeof UpdateShopStatusRequest>;
export type UpdateShopVerificationInput = z.infer<typeof UpdateShopVerificationRequest>;
export type AdminBookingListQueryInput = z.infer<typeof AdminBookingListQuery>;
export type AdminOwnerResponseType = z.infer<typeof AdminOwnerResponse>;
export type PaginatedAdminOwnersResponseType = z.infer<typeof PaginatedAdminOwnersResponse>;
export type AdminOwnerListQueryInput = z.infer<typeof AdminOwnerListQuery>;
export type AdminAvisListQueryInput = z.infer<typeof AdminAvisListQuery>;
export type AdminAvisResponseType = z.infer<typeof AdminAvisResponse>;
export type PaginatedAdminAvisResponseType = z.infer<typeof PaginatedAdminAvisResponse>;
export type ModerateAvisInput = z.infer<typeof ModerateAvisRequest>;
export type AdminSubscriptionListQueryInput = z.infer<typeof AdminSubscriptionListQuery>;
export type AdminSubscriptionResponseType = z.infer<typeof AdminSubscriptionResponse>;
export type PaginatedAdminSubscriptionsResponseType = z.infer<typeof PaginatedAdminSubscriptionsResponse>;
