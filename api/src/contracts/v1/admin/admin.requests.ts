import { z } from 'zod';
import { AdminRoleSchema } from './admin.responses.js';
import {
  emailField,
  nameField,
  passwordField,
  strongPassword,
  phoneSchema,
  otpCode,
  uuidId,
} from '../shared/fields.js';


// ── Create Admin Request ──
// Subset of the admin entity (email, phoneNumber, firstName, lastName, role).
// No password: creating an admin sends them an activation email; they set their
// own password via POST /admin/auth/activate. `.strict()` rejects server-managed
// fields like id/passwordHash/createdAt.

export const CreateAdminRequest = z.object({
  email: emailField,
  phoneNumber: phoneSchema.optional(),
  firstName: nameField('First name'),
  lastName: nameField('Last name'),
  role: AdminRoleSchema.default('admin'),
}).strict();

// ── Update Admin Request ──
// Only these fields are patchable. `.partial()` makes each optional and
// `.strict()` makes any other key (id, passwordHash, createdAt, updatedAt, or a
// typo) fail validation with a clear "Unrecognized key(s)" error.

export const UpdateAdminRequest = z.object({
  email: emailField,
  phoneNumber: phoneSchema,
  firstName: nameField('First name'),
  lastName: nameField('Last name'),
  role: AdminRoleSchema,
  isActive: z.boolean(),
  password: passwordField,
}).partial().strict();

// ── Update Own Profile Request ──
// Self-service subset of UpdateAdminRequest. Deliberately excludes `role`,
// `isActive`, and `password` so an admin can't self-escalate or change their
// password through the profile endpoint (password has its own route).

export const UpdateAdminProfileRequest = z.object({
  email: emailField,
  phoneNumber: phoneSchema,
  firstName: nameField('First name'),
  lastName: nameField('Last name'),
}).partial().strict();

// ── Admin Login Request ──
// `totpCode` is required when the admin has 2FA enabled.

export const AdminLoginRequest = z.object({
  email: emailField,
  password: passwordField,
  totpCode: otpCode.optional(),
}).strict();

// ── Two-Factor Requests ──
// POST /admin/me/2fa/setup returns a secret; enable confirms it with a first
// code; disable needs the password and a current code.

export const EnableAdminTwoFactorRequest = z.object({
  code: otpCode,
}).strict();

export const DisableAdminTwoFactorRequest = z.object({
  password: passwordField,
  code: otpCode,
}).strict();

// ── Change Own Password Request ──

export const ChangeAdminPasswordRequest = z.object({
  currentPassword: passwordField,
  newPassword: strongPassword,
}).strict();

// ── Activate Account Request ──
// An invited admin sets their initial password using the activation token they
// received by email.

export const ActivateAdminRequest = z.object({
  token: z.string().min(1, 'Token is required'),
  password: strongPassword,
}).strict();

// ── Check Link Request ──
// Lets the activation / reset page tell up front whether its link is still usable.

export const CheckAdminLinkRequest = z.object({
  token: z.string().min(1, 'Token is required'),
  purpose: z.enum(['activation', 'password_reset']),
}).strict();

// ── Forgot Password Request ──

export const ForgotAdminPasswordRequest = z.object({
  email: emailField,
}).strict();

// ── Reset Password Request ──
// Sets a new password using a password-reset token received by email.

export const ResetAdminPasswordRequest = z.object({
  token: z.string().min(1, 'Token is required'),
  newPassword: strongPassword,
}).strict();

// ── Admin ID Param ──

export const AdminIdParam = z.object({
  id: uuidId('admin ID'),
});

// ── Pagination Query ──
// NOTE: kept non-strict on purpose — the global api-version query param must pass through.

export const PaginationQuery = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().optional(),
});

// export const AdminEventListQuery = PaginationQuery.extend({
//   status: EventStatusSchema.optional(),
// });

// ── Type exports ──

export type CreateAdminInput = z.infer<typeof CreateAdminRequest>;
export type UpdateAdminInput = z.infer<typeof UpdateAdminRequest>;
export type UpdateAdminProfileInput = z.infer<typeof UpdateAdminProfileRequest>;
export type AdminLoginInput = z.infer<typeof AdminLoginRequest>;
export type EnableAdminTwoFactorInput = z.infer<typeof EnableAdminTwoFactorRequest>;
export type DisableAdminTwoFactorInput = z.infer<typeof DisableAdminTwoFactorRequest>;
export type ChangeAdminPasswordInput = z.infer<typeof ChangeAdminPasswordRequest>;
export type ActivateAdminInput = z.infer<typeof ActivateAdminRequest>;
export type CheckAdminLinkInput = z.infer<typeof CheckAdminLinkRequest>;
export type ForgotAdminPasswordInput = z.infer<typeof ForgotAdminPasswordRequest>;
export type ResetAdminPasswordInput = z.infer<typeof ResetAdminPasswordRequest>;
export type AdminIdParamInput = z.infer<typeof AdminIdParam>;
export type PaginationQueryInput = z.infer<typeof PaginationQuery>;
// export type AdminEventListQueryInput = z.infer<typeof AdminEventListQuery>;