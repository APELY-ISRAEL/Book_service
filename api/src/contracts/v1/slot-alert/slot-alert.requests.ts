import { z } from 'zod';
import { booleanQuery, dateField, uuidId } from '../shared/fields.js';

// The client is notified when a slot frees up (cancellation) in the period.
// `userId` comes from the authenticated CLIENT (/me/slot-alerts).

// ── Date range check ──
// Applied only when both bounds are present (PATCH may send one of them).

const toAfterFrom = (value: { dateFrom?: string | undefined; dateTo?: string | undefined }, ctx: z.RefinementCtx) => {
  if (value.dateFrom && value.dateTo && value.dateTo < value.dateFrom) {
    ctx.addIssue({
      code: 'custom',
      path: ['dateTo'],
      message: 'dateTo must be on or after dateFrom',
    });
  }
};

// ── Create Slot Alert Request ──
// Target a shop, a service, or both (a service alone implies its shop).

export const CreateSlotAlertRequest = z.object({
  shopId: uuidId('shop ID').optional(),
  serviceId: uuidId('service ID').optional(),
  dateFrom: dateField,
  dateTo: dateField,
}).strict().superRefine((value, ctx) => {
  if (!value.shopId && !value.serviceId) {
    ctx.addIssue({ code: 'custom', path: ['shopId'], message: 'shopId or serviceId is required' });
  }
  toAfterFrom(value, ctx);
});

// ── Update Slot Alert Request ──

export const UpdateSlotAlertRequest = z.object({
  dateFrom: dateField,
  dateTo: dateField,
  isActive: z.boolean(),
}).partial().strict().superRefine(toAfterFrom);

// ── Slot Alert ID Param ──

export const SlotAlertIdParam = z.object({
  id: uuidId('slot alert ID'),
});

// ── Slot Alert List Query ──

export const SlotAlertListQuery = z.object({
  isActive: booleanQuery.optional(),
});

// ── Type exports ──

export type CreateSlotAlertInput = z.infer<typeof CreateSlotAlertRequest>;
export type UpdateSlotAlertInput = z.infer<typeof UpdateSlotAlertRequest>;
export type SlotAlertIdParamInput = z.infer<typeof SlotAlertIdParam>;
export type SlotAlertListQueryInput = z.infer<typeof SlotAlertListQuery>;
