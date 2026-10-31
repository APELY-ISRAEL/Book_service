import { z } from 'zod';

// ── Admin Session Response ──
// « Sessions ouvertes » of the console. The token hash never leaves the server.

export const AdminSessionResponse = z.object({
  id: z.string().uuid(),
  adminId: z.string().uuid(),
  device: z.string(),
  ip: z.string(),
  place: z.string().nullable(),
  lastSeenAt: z.string().datetime(),
  expiresAt: z.string().datetime(),
  /* The session making this request. */
  isCurrent: z.boolean(),
  createdAt: z.string().datetime(),
});

// ── Admin Session List Response ──

export const AdminSessionListResponse = z.array(AdminSessionResponse);

// ── Revoke Sessions Response ──

export const RevokeAdminSessionsResponse = z.object({
  revoked: z.number().int(),
});

// ── Type exports ──

export type AdminSessionResponseType = z.infer<typeof AdminSessionResponse>;
export type AdminSessionListResponseType = z.infer<typeof AdminSessionListResponse>;
export type RevokeAdminSessionsResponseType = z.infer<typeof RevokeAdminSessionsResponse>;
