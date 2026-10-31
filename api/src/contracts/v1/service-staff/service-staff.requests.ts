import { z } from 'zod';
import { uuidId } from '../shared/fields.js';

// Both requests replace the whole set (PUT). An empty array removes every link.
// The route checks every ID belongs to the same shop.

// ── Set Service Staff Request ──

export const SetServiceStaffRequest = z.object({
  staffIds: z.array(uuidId('staff member ID')),
}).strict();

// ── Set Staff Services Request ──

export const SetStaffServicesRequest = z.object({
  serviceIds: z.array(uuidId('service ID')),
}).strict();

// ── Type exports ──

export type SetServiceStaffInput = z.infer<typeof SetServiceStaffRequest>;
export type SetStaffServicesInput = z.infer<typeof SetStaffServicesRequest>;
