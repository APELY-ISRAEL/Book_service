import type { IUserRefreshSessionRepo, IUserRepo, PaginatedResult, UserProfile, IAuditLogRepo } from '../repositories/interfaces.js';
import { recordAudit } from './audit-log.service.js';
import type { PaginationQueryInput, UpdateUserStatusInput } from '../contracts/v1/admin/index.js';
import { AppError, isForeignKeyViolation } from '../lib/errors.js';

export class AdminUserError extends AppError {}

/** AdminUserResponse shape. */
export interface AdminUserView {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  isActive: boolean;
  createdAt: Date;
}

const toView = (user: UserProfile): AdminUserView => ({
  id: user.id,
  name: `${user.firstName} ${user.lastName}`,
  email: user.email,
  phone: user.phone,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

/** Platform users as seen (and moderated) by admins. */
export class AdminUserService {
  constructor(
    private userRepo: IUserRepo,
    private refreshSessionRepo: IUserRefreshSessionRepo,
    private auditLogRepo: IAuditLogRepo,
  ) {}

  async list(query: PaginationQueryInput): Promise<PaginatedResult<AdminUserView>> {
    const result = await this.userRepo.findAll(query);
    return { ...result, data: result.data.map(toView) };
  }

  async get(id: string): Promise<AdminUserView> {
    return toView(await this.requireUser(id));
  }

  async setStatus(adminId: string, id: string, input: UpdateUserStatusInput): Promise<AdminUserView> {
    await this.requireUser(id);
    const updated = await this.userRepo.update(id, { isActive: input.isActive, deactivatedAt: input.isActive ? null : new Date() });
    if (!updated) throw new AdminUserError('User not found', 404);
    // A deactivated user is logged out everywhere.
    if (!input.isActive) await this.refreshSessionRepo.revokeAllForUser(id);
    await recordAudit(this.auditLogRepo, adminId, {
      action: input.isActive ? 'user.activate' : 'user.deactivate',
      targetType: 'user',
      targetId: id,
      details: { name: `${updated.firstName} ${updated.lastName}` },
    });
    return toView(updated);
  }

  async delete(adminId: string, id: string): Promise<void> {
    const user = await this.requireUser(id);
    try {
      await this.userRepo.delete(id);
    } catch (err) {
      if (isForeignKeyViolation(err)) {
        throw new AdminUserError('User still has shops or bookings — deactivate the account instead', 409);
      }
      throw err;
    }
    await recordAudit(this.auditLogRepo, adminId, {
      action: 'user.delete',
      targetType: 'user',
      targetId: id,
      details: { name: `${user.firstName} ${user.lastName}` },
    });
  }

  private async requireUser(id: string): Promise<UserProfile> {
    const user = await this.userRepo.findById(id);
    if (!user) throw new AdminUserError('User not found', 404);
    return user;
  }
}
