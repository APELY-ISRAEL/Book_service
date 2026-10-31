import type { AuditLogWithAdmin, IAuditLogRepo, PaginatedResult } from '../repositories/interfaces.js';
import type { AuditLogListQueryInput } from '../contracts/v1/audit-log/index.js';

export interface AuditEntry {
  /** `<targetType>.<verb>`, e.g. `shop.suspend`. */
  action: string;
  targetType: string;
  targetId?: string | null;
  details?: Record<string, unknown>;
}

/** Writes one row per admin action. Never fails the action that triggered it. */
export async function recordAudit(repo: IAuditLogRepo, adminId: string, entry: AuditEntry): Promise<void> {
  try {
    await repo.create({
      adminId,
      action: entry.action,
      targetType: entry.targetType,
      targetId: entry.targetId ?? null,
      details: entry.details ?? {},
    });
  } catch (err) {
    console.error('[audit] Failed to record admin action', entry.action, err);
  }
}

/** « Activité récente » of the admin console (read-only). */
export class AuditLogService {
  constructor(private repo: IAuditLogRepo) {}

  async list(query: AuditLogListQueryInput): Promise<PaginatedResult<AuditLogWithAdmin>> {
    return this.repo.findAll(query);
  }
}
