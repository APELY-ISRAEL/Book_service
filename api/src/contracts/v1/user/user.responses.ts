import { z } from 'zod';


// ── User Profile Response ──

export const UserProfileResponse = z.object({
  id: z.string().uuid(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email().nullable(),
  phone: z.string().nullable(),
  isActive: z.boolean(),
  role: z.enum(['CLIENT', 'PROPRIETAIRE']),
  avatarUrl: z.string().url().nullable().optional(),
  city: z.string().nullable(),
  createdAt: z.string().datetime(),
});

// ── Type exports ──

export type UserProfileResponseType = z.infer<typeof UserProfileResponse>;