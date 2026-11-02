import type { AdminShopRow, IAuditLogRepo, IShopRepo, PaginatedResult } from '../repositories/interfaces.js';
import type { AdminShopListQueryInput, UpdateShopStatusInput, UpdateShopVerificationInput } from '../contracts/v1/admin/index.js';
import { AppError } from '../lib/errors.js';
import { recordAudit } from './audit-log.service.js';

export class AdminShopError extends AppError {}

const STATUS_ACTIONS = { pending: 'shop.set_pending', active: 'shop.activate', suspended: 'shop.suspend' } as const;

/** Admin console: every shop, whatever its status; validation and suspension. */
export class AdminShopService {
  constructor(private shopRepo: IShopRepo, private auditLogRepo: IAuditLogRepo) {}

  async list(query: AdminShopListQueryInput): Promise<PaginatedResult<AdminShopRow>> {
    return this.shopRepo.findAllForAdmin(query);
  }

  async get(id: string): Promise<AdminShopRow> {
    const shop = await this.shopRepo.findForAdmin(id);
    if (!shop) throw new AdminShopError('Shop not found', 404);
    return shop;
  }

  async setStatus(adminId: string, id: string, input: UpdateShopStatusInput): Promise<AdminShopRow> {
    const shop = await this.get(id);
    if (shop.status === input.status) return shop;

    await this.shopRepo.update(id, { status: input.status });
    await recordAudit(this.auditLogRepo, adminId, {
      action: STATUS_ACTIONS[input.status],
      targetType: 'shop',
      targetId: id,
      details: { name: shop.name, from: shop.status, to: input.status, ...(input.reason ? { reason: input.reason } : {}) },
    });
    return this.get(id);
  }

  async setVerified(adminId: string, id: string, input: UpdateShopVerificationInput): Promise<AdminShopRow> {
    const shop = await this.get(id);
    if (shop.isVerified === input.isVerified) return shop;

    await this.shopRepo.update(id, { isVerified: input.isVerified });
    await recordAudit(this.auditLogRepo, adminId, {
      action: input.isVerified ? 'shop.verify' : 'shop.unverify',
      targetType: 'shop',
      targetId: id,
      details: { name: shop.name },
    });
    return this.get(id);
  }
}
