import { z } from 'zod';
import { emailField, optionalText } from '../shared/fields.js';
import { OnboardingStepSchema } from './owner-profile.responses.js';

// ── Update Owner Profile Request ──
// The profile belongs to the authenticated PROPRIETAIRE (/me/owner-profile).
// `null` clears a field.

export const UpdateOwnerProfileRequest = z.object({
  companyName: optionalText(150).min(2, 'Company name must be at least 2 characters').nullable(),
  // SIRET en France, NIF au Togo…
  taxId: optionalText(50).min(2).nullable(),
  billingAddress: optionalText(255).min(3).nullable(),
  billingEmail: emailField.nullable(),
}).partial().strict();

// ── Update Onboarding Step Request ──
// Moving to `done` sets `onboardedAt` server-side.

export const UpdateOnboardingStepRequest = z.object({
  step: OnboardingStepSchema,
}).strict();

// ── Type exports ──

// ── Deactivate Account Request ──
// An owner can't delete their account (bookings and takings must stay traceable):
// they deactivate it, with their password. Only an admin can bring it back.

export const DeactivateAccountRequest = z.object({
  password: z.string().min(1, 'Password is required'),
}).strict();

export type DeactivateAccountInput = z.infer<typeof DeactivateAccountRequest>;
export type UpdateOwnerProfileInput = z.infer<typeof UpdateOwnerProfileRequest>;
export type UpdateOnboardingStepInput = z.infer<typeof UpdateOnboardingStepRequest>;
