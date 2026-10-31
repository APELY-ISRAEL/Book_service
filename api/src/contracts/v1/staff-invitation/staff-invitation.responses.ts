import { z } from 'zod';
import { StaffRoleSchema } from '../staff-member/staff-member.responses.js';

// ── Staff Invitation Response ──
// The token itself is only sent by email (only its hash is stored).

export const StaffInvitationResponse = z.object({
  id: z.string().uuid(),
  shopId: z.string().uuid(),
  email: z.string().email(),
  role: StaffRoleSchema,
  expiresAt: z.string().datetime(),
  acceptedAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
});

// ── Staff Invitation List Response ──

export const StaffInvitationListResponse = z.array(StaffInvitationResponse);

// ── Invitation Preview Response ──
// What the invitee sees before accepting (public, by token).

export const StaffInvitationPreviewResponse = z.object({
  shopId: z.string().uuid(),
  shopName: z.string(),
  email: z.string().email(),
  role: StaffRoleSchema,
  expiresAt: z.string().datetime(),
});

// ── Type exports ──

export type StaffInvitationResponseType = z.infer<typeof StaffInvitationResponse>;
export type StaffInvitationListResponseType = z.infer<typeof StaffInvitationListResponse>;
export type StaffInvitationPreviewResponseType = z.infer<typeof StaffInvitationPreviewResponse>;
