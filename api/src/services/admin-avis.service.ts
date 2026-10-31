import type { AvisWithContext, IAuditLogRepo, IAvisRepo, PaginatedResult } from '../repositories/interfaces.js';
import type { AdminAvisListQueryInput, ModerateAvisInput } from '../contracts/v1/admin/index.js';
import { AppError } from '../lib/errors.js';
import { recordAudit } from './audit-log.service.js';

export class AdminAvisError extends AppError {}

/** Moderation of the reviews reported by shop owners: keep or remove. */
export class AdminAvisService {
  constructor(private avisRepo: IAvisRepo, private auditLogRepo: IAuditLogRepo) {}

  async list(query: AdminAvisListQueryInput): Promise<PaginatedResult<AvisWithContext>> {
    return this.avisRepo.findForModeration(query);
  }

  async moderate(adminId: string, id: string, input: ModerateAvisInput): Promise<AvisWithContext> {
    const review = await this.avisRepo.findWithContext(id);
    if (!review) throw new AdminAvisError('Review not found', 404);
    if (review.moderationStatus !== 'reported') throw new AdminAvisError('Only a reported review can be moderated', 409);

    await this.avisRepo.update(id, { moderationStatus: input.decision });
    await recordAudit(this.auditLogRepo, adminId, {
      action: input.decision === 'removed' ? 'avis.remove' : 'avis.keep',
      targetType: 'avis',
      targetId: id,
      details: { shopId: review.shopId, reason: review.reportReason },
    });

    const updated = await this.avisRepo.findWithContext(id);
    if (!updated) throw new AdminAvisError('Review not found', 404);
    return updated;
  }
}
