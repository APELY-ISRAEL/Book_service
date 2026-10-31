import type { ISubscriptionRepo, PaginatedResult, SubscriptionWithOwner } from '../repositories/interfaces.js';
import type { AdminSubscriptionListQueryInput } from '../contracts/v1/admin/index.js';

/** Admin console: every owner's subscription (read-only). */
export class AdminSubscriptionService {
  constructor(private subscriptionRepo: ISubscriptionRepo) {}

  async list(query: AdminSubscriptionListQueryInput): Promise<PaginatedResult<SubscriptionWithOwner>> {
    return this.subscriptionRepo.findAll(query);
  }
}
