import { z } from 'zod';

// ── Enums ──

export const SubscriptionPlanSchema = z.enum(['essentiel', 'pro', 'reseau']);
export type SubscriptionPlanType = z.infer<typeof SubscriptionPlanSchema>;

export const SubscriptionStatusSchema = z.enum(['trial', 'active', 'past_due', 'canceled']);
export type SubscriptionStatusType = z.infer<typeof SubscriptionStatusSchema>;

export const PaymentProviderSchema = z.enum(['stripe', 'fedapay']);
export type PaymentProviderType = z.infer<typeof PaymentProviderSchema>;

// ── Subscription Response ──
// Provider customer/subscription IDs stay server-side (stripped on serialization).

export const SubscriptionResponse = z.object({
  id: z.string().uuid(),
  ownerId: z.string().uuid(),
  plan: SubscriptionPlanSchema,
  status: SubscriptionStatusSchema,
  trialEndsAt: z.string().datetime().nullable(),
  currentPeriodEnd: z.string().datetime().nullable(),
  provider: PaymentProviderSchema.nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

// ── Subscription Plans Response ──
// Catalog shown on the « Choisir une offre » step (static, server config).

export const SubscriptionPlanResponse = z.object({
  plan: SubscriptionPlanSchema,
  name: z.string(),
  priceMonthly: z.number(),
  currency: z.string(),
  /* null = unlimited */
  maxShops: z.number().int().nullable(),
  maxStaff: z.number().int().nullable(),
  trialDays: z.number().int(),
  features: z.array(z.string()),
});

export const SubscriptionPlanListResponse = z.array(SubscriptionPlanResponse);

// ── Checkout Response ──
// Hosted payment page of the provider; the webhook activates the subscription.

export const SubscriptionCheckoutResponse = z.object({
  checkoutUrl: z.string().url(),
});

// ── Type exports ──

export type SubscriptionResponseType = z.infer<typeof SubscriptionResponse>;
export type SubscriptionPlanResponseType = z.infer<typeof SubscriptionPlanResponse>;
export type SubscriptionPlanListResponseType = z.infer<typeof SubscriptionPlanListResponse>;
export type SubscriptionCheckoutResponseType = z.infer<typeof SubscriptionCheckoutResponse>;
