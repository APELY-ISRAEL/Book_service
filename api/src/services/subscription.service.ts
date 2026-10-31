import type { IOwnerProfileRepo, ISubscriptionRepo, SubscriptionEntity } from '../repositories/interfaces.js';
import type { ChangeSubscriptionPlanInput, StartSubscriptionInput, SubscriptionCheckoutInput } from '../contracts/v1/subscription/index.js';
import { AppError } from '../lib/errors.js';
import { PLANS, planOf, type PlanDefinition } from '../lib/plans.js';

export class SubscriptionError extends AppError {}

/**
 * The owner's platform subscription (one per owner, it covers all their shops).
 * Starts as a free trial; online payment (Stripe / FedaPay) is not wired yet.
 */
export class SubscriptionService {
  constructor(private repo: ISubscriptionRepo, private ownerProfileRepo: IOwnerProfileRepo) {}

  listPlans(): PlanDefinition[] {
    return PLANS;
  }

  async getMine(ownerId: string): Promise<SubscriptionEntity> {
    const subscription = await this.repo.findByOwnerId(ownerId);
    if (!subscription) throw new SubscriptionError('No subscription yet', 404);
    return subscription;
  }

  async start(ownerId: string, input: StartSubscriptionInput): Promise<SubscriptionEntity> {
    if (await this.repo.findByOwnerId(ownerId)) throw new SubscriptionError('You already have a subscription', 409);

    // subscriptions.owner_id references owner_profiles: make sure the profile exists.
    const profile = (await this.ownerProfileRepo.findByUserId(ownerId)) ?? await this.ownerProfileRepo.create({ userId: ownerId });

    const trialDays = planOf(input.plan).trialDays;
    const subscription = await this.repo.create({
      ownerId,
      plan: input.plan,
      status: 'trial',
      trialEndsAt: new Date(Date.now() + trialDays * 24 * 60 * 60 * 1000),
    });

    // Choosing a plan is the last onboarding step.
    if (profile.onboardingStep !== 'done') {
      await this.ownerProfileRepo.update(ownerId, {
        onboardingStep: 'done',
        ...(profile.onboardedAt ? {} : { onboardedAt: new Date() }),
      });
    }
    return subscription;
  }

  async changePlan(ownerId: string, input: ChangeSubscriptionPlanInput): Promise<SubscriptionEntity> {
    const subscription = await this.getMine(ownerId);
    if (subscription.status === 'canceled') throw new SubscriptionError('This subscription is canceled', 409);

    const updated = await this.repo.update(subscription.id, { plan: input.plan });
    if (!updated) throw new SubscriptionError('No subscription yet', 404);
    return updated;
  }

  async createCheckout(_ownerId: string, _input: SubscriptionCheckoutInput): Promise<{ checkoutUrl: string }> {
    // TODO: create a Stripe Checkout / FedaPay session, store providerCustomerId,
    // and activate the subscription from the provider's webhook.
    throw new SubscriptionError('Online payment is not configured on this server', 503);
  }

  async cancel(ownerId: string): Promise<SubscriptionEntity> {
    const subscription = await this.getMine(ownerId);
    if (subscription.status === 'canceled') return subscription;

    const updated = await this.repo.update(subscription.id, { status: 'canceled' });
    if (!updated) throw new SubscriptionError('No subscription yet', 404);
    return updated;
  }
}
