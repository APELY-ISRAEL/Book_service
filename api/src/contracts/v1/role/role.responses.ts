import { z } from 'zod';

export const RoleResponse = z.object({
  id: z.string().uuid(),
  name: z.enum(['CLIENT', 'PROPRIETAIRE', 'ADMIN']),
  createdAt: z.string().datetime(),
});

export type RoleResponseType = z.infer<typeof RoleResponse>;