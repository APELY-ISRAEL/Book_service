import type { AdminSessionEntity, AdminSessionWithAdmin, IAdminSessionRepo, IAuditLogRepo } from '../repositories/interfaces.js';
import { recordAudit } from './audit-log.service.js';
import { AppError } from '../lib/errors.js';

export class AdminSessionError extends AppError {}

export type AdminSessionView = AdminSessionEntity & { isCurrent: boolean };

/**
 * « Sessions ouvertes » of the console. Sessions are opened by AdminService.login;
 * `adminAuthGuard` resolves the current one (request.adminSessionId).
 */
export class AdminSessionService {
  constructor(private repo: IAdminSessionRepo, private auditLogRepo: IAuditLogRepo) {}

  async list(adminId: string, currentSessionId: string): Promise<AdminSessionView[]> {
    const sessions = await this.repo.findActiveByAdminId(adminId);
    return sessions.map((session) => ({ ...session, isCurrent: session.id === currentSessionId }));
  }

  async revoke(adminId: string, id: string): Promise<void> {
    if (!(await this.repo.revoke(adminId, id))) throw new AdminSessionError('Session not found', 404);
  }

  /** Open sessions of the whole team (super admin). */
  async listAll(currentSessionId: string): Promise<(AdminSessionWithAdmin & { isCurrent: boolean })[]> {
    const sessions = await this.repo.findAllActive();
    return sessions.map((session) => ({ ...session, isCurrent: session.id === currentSessionId }));
  }

  /** Close another admin's session (super admin): written to the audit log. */
  async revokeAny(actorId: string, id: string): Promise<void> {
    const adminId = await this.repo.revokeAny(id);
    if (!adminId) throw new AdminSessionError('Session not found', 404);
    await recordAudit(this.auditLogRepo, actorId, { action: 'session.revoke', targetType: 'admin', targetId: adminId });
  }

  /** Log out every other device; the current session stays open. */
  async revokeOthers(adminId: string, currentSessionId: string): Promise<{ revoked: number }> {
    return { revoked: await this.repo.revokeAllExcept(adminId, currentSessionId) };
  }
}
