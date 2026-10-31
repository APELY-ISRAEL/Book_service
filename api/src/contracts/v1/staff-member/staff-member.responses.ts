import { z } from 'zod';

// ── Staff Role ──
// `owner` is the shop's PROPRIETAIRE, created with the shop.

export const StaffRoleSchema = z.enum(['owner', 'manager', 'staff']);
export type StaffRoleType = z.infer<typeof StaffRoleSchema>;

// ── Staff Member Response ──

export const StaffMemberResponse = z.object({
  id: z.string().uuid(),
  shopId: z.string().uuid(),
  /* Set once the professional has an account (invitation accepted). */
  userId: z.string().uuid().nullable(),
  name: z.string(),
  email: z.string().email().nullable(),
  role: StaffRoleSchema,
  color: z.string(),
  isActive: z.boolean(),
  /* Services this professional performs, when the route resolves them. */
  serviceIds: z.array(z.string().uuid()).optional(),
  createdAt: z.string().datetime(),
});

// ── Staff Member List Response ──

export const StaffMemberListResponse = z.array(StaffMemberResponse);

// ── Type exports ──

export type StaffMemberResponseType = z.infer<typeof StaffMemberResponse>;
export type StaffMemberListResponseType = z.infer<typeof StaffMemberListResponse>;
