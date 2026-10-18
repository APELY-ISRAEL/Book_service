import { z } from 'zod';

// ── Categorie Response ──

export const CategorieResponse = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  createdAt: z.string().datetime(),
});

// ── Categorie List Response ──

export const CategorieListResponse = z.array(CategorieResponse);

// ── Type exports ──

export type CategorieResponseType = z.infer<typeof CategorieResponse>;
export type CategorieListResponseType = z.infer<typeof CategorieListResponse>;
