import type { InferSelectModel } from 'drizzle-orm';
import { subscriptions } from '../db/schema.js';

export type SubscriptionEntity = InferSelectModel<typeof subscriptions>;
export type SubscriptionPlan = SubscriptionEntity['plan'];
export type SubscriptionStatus = SubscriptionEntity['status'];