import { z } from 'zod';
import { emailField, uuidId } from '../shared/fields.js';
import { AssignableStaffRoleSchema } from '../staff-member/staff-member.requests.js';

// ── Create Staff Invitation Request ──
// /shops/:shopId/invitations — emails a single-use, expiring link.

export const CreateStaffInvitationRequest = z.object({
  email: emailField,
  role: AssignableStaffRoleSchema.default('staff'),
}).strict();

// ── Invitation Token ──
// Accepting requires an authenticated account; the staff member is linked to it.

export const StaffInvitationTokenQuery = z.object({
  token: z.string().min(1, 'Token is required'),
});

export const AcceptStaffInvitationRequest = z.object({
  token: z.string().min(1, 'Token is required'),
}).strict();

// ── Staff Invitation ID Param ──

export const StaffInvitationIdParam = z.object({
  id: uuidId('invitation ID'),
});

// ── Type exports ──

export type CreateStaffInvitationInput = z.infer<typeof CreateStaffInvitationRequest>;
export type StaffInvitationTokenQueryInput = z.infer<typeof StaffInvitationTokenQuery>;
export type AcceptStaffInvitationInput = z.infer<typeof AcceptStaffInvitationRequest>;
export type StaffInvitationIdParamInput = z.infer<typeof StaffInvitationIdParam>;
