import { z } from 'zod';

// ── Pagination ──
// NOTE: query schemas stay non-strict on purpose — the global api-version query param must pass through.

export const paginationQueryShape = {
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
};

export const paginated = <T extends z.ZodTypeAny>(item: T) =>
  z.object({
    data: z.array(item),
    total: z.number().int(),
    page: z.number().int(),
    limit: z.number().int(),
  });
