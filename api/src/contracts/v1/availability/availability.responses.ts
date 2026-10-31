import { z } from 'zod';

// ── Day Of Week ──

export const DayOfWeekSchema = z.enum([
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
]);
export type DayOfWeekType = z.infer<typeof DayOfWeekSchema>;

// ── Availability Response ──

export const AvailabilityResponse = z.object({
  id: z.string().uuid(),
  shopId: z.string().uuid(),
  /* null = opening hours of the whole shop. */
  staffId: z.string().uuid().nullable(),
  dayOfWeek: DayOfWeekSchema,
  startTime: z.string(),
  endTime: z.string(),
  specificDate: z.string().nullable(),
  isActive: z.boolean(),
  createdAt: z.string().datetime(),
});

// ── Availability List Response ──

export const AvailabilityListResponse = z.array(AvailabilityResponse);

// ── Available Slots Response ──

export const AvailableSlotsResponse = z.object({
  serviceId: z.string().uuid(),
  date: z.string(),
  durationMinutes: z.number().int(),
  slots: z.array(z.object({
    startAt: z.string().datetime({ offset: true }),
    endAt: z.string().datetime({ offset: true }),
    /* Professionals free on this slot, when staff is managed. */
    staffIds: z.array(z.string().uuid()).optional(),
  })),
});

// ── Type exports ──

export type AvailabilityResponseType = z.infer<typeof AvailabilityResponse>;
export type AvailabilityListResponseType = z.infer<typeof AvailabilityListResponse>;
export type AvailableSlotsResponseType = z.infer<typeof AvailableSlotsResponse>;
