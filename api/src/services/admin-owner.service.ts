import type { IOwnerProfileRepo, ISubscriptionRepo, IUserRepo, OwnerWithProfile, PaginatedResult, SubscriptionEntity } from '../repositories/interfaces.js';
import type { AdminOwnerListQueryInput } from '../contracts/v1/admin/index.js';
import { AppError } from '../lib/errors.js';

export class AdminOwnerError extends AppError {}

/** AdminOwnerResponse: the AdminUserResponse fields + company, onboarding, shops and plan. */
const toView = ({ user, profile, shopsCount }: OwnerWithProfile, subscription: SubscriptionEntity | null) => ({
  id: user.id,
  name: `${user.firstName} ${user.lastName}`,
  email: user.email,
  phone: user.phone,
  isActive: user.isActive,
  createdAt: user.createdAt,
  companyName: profile.companyName,
  onboardingStep: profile.onboardingStep,
  shopsCount,
  subscription,
});

/** Admin console: shop owners and where they stand (onboarding, subscription). */
export class AdminOwnerService {
  constructor(
    private userRepo: IUserRepo,
    private ownerProfileRepo: IOwnerProfileRepo,
    private subscriptionRepo: ISubscriptionRepo,
  ) {}

  async list(query: AdminOwnerListQueryInput) {
    const result = await this.ownerProfileRepo.findAllWithUser(query);
    // One lookup per row: a page holds at most 100 owners.
    const subscriptions = await Promise.all(result.data.map((owner) => this.subscriptionRepo.findByOwnerId(owner.user.id)));
    return {
      ...result,
      data: result.data.map((owner, index) => toView(owner, subscriptions[index] ?? null)),
    } satisfies PaginatedResult<ReturnType<typeof toView>>;
  }

  async get(userId: string) {
    const owner = await this.ownerProfileRepo.findWithUser(userId);
    if (!owner) {
      const user = await this.userRepo.findById(userId);
      throw new AdminOwnerError(user ? 'This user is not a shop owner' : 'Owner not found', 404);
    }
    return toView(owner, await this.subscriptionRepo.findByOwnerId(userId));
  }
}
