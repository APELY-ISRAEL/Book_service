import { z } from 'zod';
import { PaymentMethodSchema } from '../payment/payment.responses.js';

// ── Owner Notifications ──
// Per event (newBooking, cancellation, …): notify in the app and/or by email.

export const OwnerNotificationsSchema = z.record(
  z.string(),
  z.object({
    app: z.boolean(),
    email: z.boolean(),
  }),
);
export type OwnerNotificationsType = z.infer<typeof OwnerNotificationsSchema>;

// ── Shop Settings Response ──

export const ShopSettingsResponse = z.object({
  shopId: z.string().uuid(),
  // Réservation
  cancellationDelayHours: z.number().int(),
  minNoticeHours: z.number().int(),
  bookingHorizonDays: z.number().int(),
  autoConfirm: z.boolean(),
  payOnSite: z.boolean(),
  // Rappels
  reminderDayBefore: z.boolean(),
  reminderTime: z.string(),
  reminderSms: z.boolean(),
  ownerNotifications: OwnerNotificationsSchema,
  // Comptabilité
  currency: z.string(),
  paymentMethods: z.array(PaymentMethodSchema),
  autoClose: z.boolean(),
  closeAt: z.string(),
  updatedAt: z.string().datetime(),
});

// ── Type exports ──

export type ShopSettingsResponseType = z.infer<typeof ShopSettingsResponse>;
