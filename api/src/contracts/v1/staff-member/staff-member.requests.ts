import { z } from 'zod';
import { booleanQuery, emailField, hexColorField, uuidId } from '../shared/fields.js';
import { StaffRoleSchema } from './staff-member.responses.js';

// ── Assignable roles ──
// `owner` is never assigned through the API.

export const AssignableStaffRoleSchema = StaffRoleSchema.exclude(['owner']);

// ── Staff Member fields ──
// `shopId` comes from the route (/shops/:shopId/staff), not the body.
// `userId` is only set when an invitation is accepted.

const staffFields = {
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: emailField,
  role: AssignableStaffRoleSchema,
  color: hexColorField,
  isActive: z.boolean(),
};

// ── Create Staff Member Request ──
// `serviceIds`: services this professional performs (service_staff rows).

export const CreateStaffMemberRequest = z.object({
  ...staffFields,
  email: staffFields.email.optional(),
  role: staffFields.role.default('staff'),
  isActive: staffFields.isActive.default(true),
  serviceIds: z.array(uuidId('service ID')).optional(),
}).strict();

// ── Update Staff Member Request ──

export const UpdateStaffMemberRequest = z.object({
  ...staffFields,
  email: staffFields.email.nullable(),
}).partial().strict();

// ── Staff Member ID Params ──

/* /staff/:id */
export const StaffMemberIdParam = z.object({
  id: uuidId('staff member ID'),
});

/* Nested routes: /staff/:staffId/... */
export const StaffRouteParam = z.object({
  staffId: uuidId('staff member ID'),
});

// ── Staff Member List Query ──

export const StaffMemberListQuery = z.object({
  isActive: booleanQuery.optional(),
  serviceId: uuidId('service ID').optional(),
});

// ── Type exports ──

export type AssignableStaffRoleType = z.infer<typeof AssignableStaffRoleSchema>;
export type CreateStaffMemberInput = z.infer<typeof CreateStaffMemberRequest>;
export type UpdateStaffMemberInput = z.infer<typeof UpdateStaffMemberRequest>;
export type StaffMemberIdParamInput = z.infer<typeof StaffMemberIdParam>;
export type StaffRouteParamInput = z.infer<typeof StaffRouteParam>;
export type StaffMemberListQueryInput = z.infer<typeof StaffMemberListQuery>;
