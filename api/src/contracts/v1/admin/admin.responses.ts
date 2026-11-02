import { z } from 'zod';

// ── Admin Role ──

export const AdminRoleSchema = z.enum(['super_admin', 'admin']);
export type AdminRole = z.infer<typeof AdminRoleSchema>;

// ── Admin Response ──
// The admin entity as serialized over the wire (passwordHash omitted). The
// zod-validation plugin's preSerialization hook validates every 2xx payload
// against this schema, stripping unknown keys (passwordHash) and converting
// Date fields to ISO strings — so routes can send the raw AdminEntity directly,
// no hand-written mapper needed.

export const AdminResponse = z.object({
  token: z.string().optional(),
  id: z.string().uuid(),
  email: z.string().email(),
  phoneNumber: z.string().nullable(),
  firstName: z.string(),
  lastName: z.string(),
  role: AdminRoleSchema,
  isActive: z.boolean(),
  twoFactorEnabled: z.boolean(),
  avatarUrl: z.string().url().nullable().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

// ── Created Admin Response ──
// POST /admin/admins. The activation token and link are returned to the inviting
// super admin, who can pass the link on when the email can't be delivered.

export const CreatedAdminResponse = AdminResponse.extend({
  activationToken: z.string().optional(),
  activationLink: z.string().optional(),
});

export type CreatedAdminResponseType = z.infer<typeof CreatedAdminResponse>;

// ── Admin Auth Response ──

export const AdminAuthResponse = z.object({
  token: z.string(),
  admin: AdminResponse,
});

// ── Two-Factor Setup Response ──
// TOTP secret to scan in Google Authenticator; 2FA is only enabled once a
// first code is verified (EnableAdminTwoFactorRequest).

export const AdminTwoFactorSetupResponse = z.object({
  secret: z.string(),
  otpauthUrl: z.string(),
});

// ── Paginated Admins Response ──

export const PaginatedAdminsResponse = z.object({
  data: z.array(AdminResponse),
  total: z.number().int(),
  page: z.number().int(),
  limit: z.number().int(),
});

// ── Type exports ──

export type AdminResponseType = z.infer<typeof AdminResponse>;
export type AdminAuthResponseType = z.infer<typeof AdminAuthResponse>;
export type AdminTwoFactorSetupResponseType = z.infer<typeof AdminTwoFactorSetupResponse>;
export type PaginatedAdminsResponseType = z.infer<typeof PaginatedAdminsResponse>;