import { z } from 'zod';
import { dateField, optionalText, uuidId } from '../shared/fields.js';

// ── Date range check ──
// Applied only when both bounds are present (PATCH may send one of them; the
// route must then re-check against the stored value).

const toAfterFrom = (value: { fromDate?: string | undefined; toDate?: string | undefined }, ctx: z.RefinementCtx) => {
  if (value.fromDate && value.toDate && value.toDate < value.fromDate) {
    ctx.addIssue({
      code: 'custom',
      path: ['toDate'],
      message: 'toDate must be on or after fromDate',
    });
  }
};

// ── Shop Closure fields ──
// `shopId` comes from the route (/shops/:shopId/closures), not the body.
// Both dates are inclusive: a single closed day has fromDate === toDate.

const closureFields = {
  fromDate: dateField,
  toDate: dateField,
  reason: optionalText(255),
};

// ── Create Shop Closure Request ──

export const CreateShopClosureRequest = z.object({
  ...closureFields,
  reason: closureFields.reason.optional(),
}).strict().superRefine(toAfterFrom);

// ── Update Shop Closure Request ──

export const UpdateShopClosureRequest = z.object({
  ...closureFields,
  reason: closureFields.reason.nullable(),
}).partial().strict().superRefine(toAfterFrom);

// ── Shop Closure ID Param ──

export const ShopClosureIdParam = z.object({
  id: uuidId('closure ID'),
});

// ── Shop Closure List Query ──
// Closures overlapping [from, to]; no bounds = all of them.

export const ShopClosureListQuery = z.object({
  from: dateField.optional(),
  to: dateField.optional(),
});

// ── Type exports ──

export type CreateShopClosureInput = z.infer<typeof CreateShopClosureRequest>;
export type UpdateShopClosureInput = z.infer<typeof UpdateShopClosureRequest>;
export type ShopClosureIdParamInput = z.infer<typeof ShopClosureIdParam>;
export type ShopClosureListQueryInput = z.infer<typeof ShopClosureListQuery>;
