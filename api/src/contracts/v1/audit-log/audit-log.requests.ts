import { z } from 'zod';
import { datetimeField, uuidId } from '../shared/fields.js';
import { paginationQueryShape } from '../shared/pagination.js';

// Logs are written server-side by admin routes: read-only over the API
// (/admin/audit-logs, « Activité récente »).

// ── Audit Log List Query ──

export const AuditLogListQuery = z.object({
  ...paginationQueryShape,
  adminId: uuidId('admin ID').optional(),
  action: z.string().trim().optional(),
  targetType: z.string().trim().optional(),
  targetId: uuidId('target ID').optional(),
  from: datetimeField.optional(),
  to: datetimeField.optional(),
});

// ── Type exports ──

export type AuditLogListQueryInput = z.infer<typeof AuditLogListQuery>;
