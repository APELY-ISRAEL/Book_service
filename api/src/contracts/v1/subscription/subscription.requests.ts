import { z } from 'zod';
import { PaymentProviderSchema, SubscriptionPlanSchema } from './subscription.responses.js';

// One subscription per owner (/me/subscription); it covers all their shops.

// ── Start Subscription Request ──
// Starts the free trial on the chosen plan (onboarding step `plan`).

export const StartSubscriptionRequest = z.object({
  plan: SubscriptionPlanSchema,
}).strict();

// ── Change Plan Request ──

export const ChangeSubscriptionPlanRequest = z.object({
  plan: SubscriptionPlanSchema,
}).strict();

// ── Checkout Request ──
// Opens a payment session with the provider (Stripe for cards, FedaPay for
// mobile money).

export const SubscriptionCheckoutRequest = z.object({
  plan: SubscriptionPlanSchema,
  provider: PaymentProviderSchema,
  successUrl: z.string().url(),
  cancelUrl: z.string().url(),
}).strict();

// ── Type exports ──

export type StartSubscriptionInput = z.infer<typeof StartSubscriptionRequest>;
export type ChangeSubscriptionPlanInput = z.infer<typeof ChangeSubscriptionPlanRequest>;
export type SubscriptionCheckoutInput = z.infer<typeof SubscriptionCheckoutRequest>;
