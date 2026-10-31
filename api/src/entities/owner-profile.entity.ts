import type { InferSelectModel } from 'drizzle-orm';
import { ownerProfiles } from '../db/schema.js';

export type OwnerProfileEntity = InferSelectModel<typeof ownerProfiles>;
export type OnboardingStep = OwnerProfileEntity['onboardingStep'];