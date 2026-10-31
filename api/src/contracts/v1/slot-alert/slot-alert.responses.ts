import { z } from 'zod';

// ── Slot Alert Response ──

export const SlotAlertResponse = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  shopId: z.string().uuid().nullable(),
  serviceId: z.string().uuid().nullable(),
  dateFrom: z.string(),
  dateTo: z.string(),
  isActive: z.boolean(),
  lastNotifiedAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
});

// ── Slot Alert List Response ──

export const SlotAlertListResponse = z.array(SlotAlertResponse);

// ── Type exports ──

export type SlotAlertResponseType = z.infer<typeof SlotAlertResponse>;
export type SlotAlertListResponseType = z.infer<typeof SlotAlertListResponse>;
