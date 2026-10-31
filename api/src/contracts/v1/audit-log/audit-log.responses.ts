import { z } from 'zod';
import { paginated } from '../shared/pagination.js';

// ── Audit Log Response ──
// One row per admin action, e.g. action `shop.suspend`, targetType `shop`.

export const AuditLogResponse = z.object({
  id: z.string().uuid(),
  /* null once the admin is deleted. */
  adminId: z.string().uuid().nullable(),
  /* "First Last", when the route resolves it. */
  adminName: z.string().nullable().optional(),
  action: z.string(),
  targetType: z.string(),
  targetId: z.string().uuid().nullable(),
  details: z.record(z.string(), z.unknown()),
  createdAt: z.string().datetime(),
});

// ── Paginated Audit Logs Response ──

export const PaginatedAuditLogsResponse = paginated(AuditLogResponse);

// ── Type exports ──

export type AuditLogResponseType = z.infer<typeof AuditLogResponse>;
export type PaginatedAuditLogsResponseType = z.infer<typeof PaginatedAuditLogsResponse>;
