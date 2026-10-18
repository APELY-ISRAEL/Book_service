import { z } from 'zod';
import { optionalText, uuidId } from '../shared/fields.js';

// ── Create Categorie Request ──

export const CreateCategorieRequest = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  description: optionalText(500).optional(),
}).strict();

// ── Update Categorie Request ──

export const UpdateCategorieRequest = CreateCategorieRequest.partial().strict();

// ── Categorie ID Param ──

export const CategorieIdParam = z.object({
  id: uuidId('category ID'),
});

// ── Type exports ──

export type CreateCategorieInput = z.infer<typeof CreateCategorieRequest>;
export type UpdateCategorieInput = z.infer<typeof UpdateCategorieRequest>;
export type CategorieIdParamInput = z.infer<typeof CategorieIdParam>;
