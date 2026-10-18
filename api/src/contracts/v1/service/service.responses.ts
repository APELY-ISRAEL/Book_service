import { z } from 'zod';
import { paginated } from '../shared/pagination.js';

// ── Service Response ──

export const ServiceResponse = z.object({
  id: z.string().uuid(),
  shopId: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  price: z.number(),
  durationMinutes: z.number().int(),
  isActive: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

// ── Paginated Services Response ──

export const PaginatedServicesResponse = paginated(ServiceResponse);

// ── Type exports ──

export type ServiceResponseType = z.infer<typeof ServiceResponse>;
export type PaginatedServicesResponseType = z.infer<typeof PaginatedServicesResponse>;
