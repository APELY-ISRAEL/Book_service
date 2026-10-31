import { z } from 'zod';
import { booleanQuery, dateField, normalizeTime, timeField, uuidId } from '../shared/fields.js';
import { DayOfWeekSchema } from './availability.responses.js';


// ── Time range check ──
// Applied only when both bounds are present (PATCH may send one of them; the
// route must then re-check against the stored value).

const endAfterStart = (value: { startTime?: string | undefined; endTime?: string | undefined }, ctx: z.RefinementCtx) => {
  if (value.startTime && value.endTime && normalizeTime(value.endTime) <= normalizeTime(value.startTime)) {
    ctx.addIssue({
      code: 'custom',
      path: ['endTime'],
      message: 'endTime must be after startTime',
    });
  }
};

// ── Availability fields ──
// `shopId` comes from the route (/shops/:shopId/availabilities), not the body.
// `specificDate` set → the slot applies to that date only (exception/override).
// `staffId` set → hours of that professional; omitted → hours of the whole shop.

const availabilityFields = {
  staffId: uuidId('staff member ID'),
  dayOfWeek: DayOfWeekSchema,
  startTime: timeField,
  endTime: timeField,
  specificDate: dateField,
  isActive: z.boolean(),
};

// ── Create Availability Request ──

export const CreateAvailabilityRequest = z.object({
  ...availabilityFields,
  staffId: availabilityFields.staffId.optional(),
  specificDate: availabilityFields.specificDate.optional(),
  isActive: availabilityFields.isActive.default(true),
}).strict().superRefine(endAfterStart);

// ── Update Availability Request ──

export const UpdateAvailabilityRequest = z.object({
  ...availabilityFields,
  staffId: availabilityFields.staffId.nullable(),
  specificDate: availabilityFields.specificDate.nullable(),
}).partial().strict().superRefine(endAfterStart);

// ── Availability ID Param ──

export const AvailabilityIdParam = z.object({
  id: uuidId('availability ID'),
});

// ── Availability List Query ──

export const AvailabilityListQuery = z.object({
  staffId: uuidId('staff member ID').optional(),
  dayOfWeek: DayOfWeekSchema.optional(),
  specificDate: dateField.optional(),
  isActive: booleanQuery.optional(),
});

// ── Available Slots Query ──
// Free booking slots for a service on a given day (availabilities minus
// existing bookings).

export const AvailableSlotsQuery = z.object({
  serviceId: uuidId('service ID'),
  date: dateField,
  staffId: uuidId('staff member ID').optional(),
});

// ── Type exports ──

export type CreateAvailabilityInput = z.infer<typeof CreateAvailabilityRequest>;
export type UpdateAvailabilityInput = z.infer<typeof UpdateAvailabilityRequest>;
export type AvailabilityIdParamInput = z.infer<typeof AvailabilityIdParam>;
export type AvailabilityListQueryInput = z.infer<typeof AvailabilityListQuery>;
export type AvailableSlotsQueryInput = z.infer<typeof AvailableSlotsQuery>;
