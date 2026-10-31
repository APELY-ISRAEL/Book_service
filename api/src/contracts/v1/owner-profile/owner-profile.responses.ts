import { z } from 'zod';

// ── Onboarding Step ──

export const OnboardingStepSchema = z.enum(['company', 'shop', 'hours', 'services', 'plan', 'done']);
export type OnboardingStepType = z.infer<typeof OnboardingStepSchema>;

// ── Owner Profile Response ──
// One per PROPRIETAIRE account, created with it.

export const OwnerProfileResponse = z.object({
  userId: z.string().uuid(),
  companyName: z.string().nullable(),
  taxId: z.string().nullable(),
  billingAddress: z.string().nullable(),
  billingEmail: z.string().email().nullable(),
  onboardingStep: OnboardingStepSchema,
  onboardedAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

// ── Type exports ──

export type OwnerProfileResponseType = z.infer<typeof OwnerProfileResponse>;
