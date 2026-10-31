import type { IOwnerProfileRepo, OwnerProfileEntity } from '../repositories/interfaces.js';
import type { UpdateOnboardingStepInput, UpdateOwnerProfileInput } from '../contracts/v1/owner-profile/index.js';

/** Company, billing and onboarding progress of a PROPRIETAIRE. */
export class OwnerProfileService {
  constructor(private repo: IOwnerProfileRepo) {}

  /** The profile, created on first access for owners who signed up before it existed. */
  async get(userId: string): Promise<OwnerProfileEntity> {
    return (await this.repo.findByUserId(userId)) ?? this.repo.create({ userId });
  }

  async update(userId: string, input: UpdateOwnerProfileInput): Promise<OwnerProfileEntity> {
    await this.get(userId);
    const updated = await this.repo.update(userId, input);
    return updated ?? this.get(userId);
  }

  async setOnboardingStep(userId: string, input: UpdateOnboardingStepInput): Promise<OwnerProfileEntity> {
    const profile = await this.get(userId);
    const updated = await this.repo.update(userId, {
      onboardingStep: input.step,
      // First time the owner finishes onboarding.
      ...(input.step === 'done' && !profile.onboardedAt ? { onboardedAt: new Date() } : {}),
    });
    return updated ?? profile;
  }
}
