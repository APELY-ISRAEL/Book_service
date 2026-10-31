import type { AdminSessionEntity, IAdminSessionRepo } from '../repositories/interfaces.js';
import { AppError } from '../lib/errors.js';

export class AdminSessionError extends AppError {}

export type AdminSessionView = AdminSessionEntity & { isCurrent: boolean };

/**
 * « Sessions ouvertes » of the console. Sessions are opened by AdminService.login;
 * `adminAuthGuard` resolves the current one (request.adminSessionId).
 */
export class AdminSessionService {
  constructor(private repo: IAdminSessionRepo) {}

  async list(adminId: string, currentSessionId: string): Promise<AdminSessionView[]> {
    const sessions = await this.repo.findActiveByAdminId(adminId);
    return sessions.map((session) => ({ ...session, isCurrent: session.id === currentSessionId }));
  }

  async revoke(adminId: string, id: string): Promise<void> {
    if (!(await this.repo.revoke(adminId, id))) throw new AdminSessionError('Session not found', 404);
  }

  /** Log out every other device; the current session stays open. */
  async revokeOthers(adminId: string, currentSessionId: string): Promise<{ revoked: number }> {
    return { revoked: await this.repo.revokeAllExcept(adminId, currentSessionId) };
  }
}
