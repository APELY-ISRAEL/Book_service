import { z } from 'zod';
import { currencyField, timeField } from '../shared/fields.js';
import { PaymentMethodSchema } from '../payment/payment.responses.js';
import { OwnerNotificationsSchema } from './shop-settings.responses.js';

// ── Update Shop Settings Request ──
// /shops/:shopId/settings — the row is created with the shop, so there's only
// GET and PATCH.

export const UpdateShopSettingsRequest = z.object({
  // Réservation
  cancellationDelayHours: z.number().int().min(0).max(24 * 30),
  minNoticeHours: z.number().int().min(0).max(24 * 7),
  bookingHorizonDays: z.number().int().min(1).max(365),
  autoConfirm: z.boolean(),
  payOnSite: z.boolean(),
  // Rappels
  reminderDayBefore: z.boolean(),
  reminderTime: timeField,
  reminderSms: z.boolean(),
  ownerNotifications: OwnerNotificationsSchema,
  // Comptabilité
  currency: currencyField,
  paymentMethods: z.array(PaymentMethodSchema).min(1, 'At least one payment method is required'),
  autoClose: z.boolean(),
  closeAt: timeField,
}).partial().strict();

// ── Type exports ──

export type UpdateShopSettingsInput = z.infer<typeof UpdateShopSettingsRequest>;
