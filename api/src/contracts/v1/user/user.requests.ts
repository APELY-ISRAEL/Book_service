import { z } from "zod";
import { emailField, nameField, phoneSchema, strongPassword, uuidId } from "../shared/fields.js";



// ── Create User Request ──

export const CreateUserRequest = z.object({
  firstName: nameField('First name'),
  lastName: nameField('Last name'),
  phone: phoneSchema,
  email: emailField,
  password: strongPassword,
  // Ville affichée dans « Autour de vous » (mobile).
  city: z.string().trim().min(2, 'City must be at least 2 characters').max(100).optional(),
  // Account type chosen at signup: customer or shop owner.
  role: z.enum(['CLIENT', 'PROPRIETAIRE']).default('CLIENT'),
});

// ── Update User Request ──

export const UpdateUserRequest = CreateUserRequest.partial().omit({
  password: true,
  email: true,
  role: true,
}).strict();

// ── Delete User Param ──

export const UserIdParam = z.object({
  id: uuidId('user ID'),
});

// ── Password Update ──

export const UpdatePasswordRequest = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: strongPassword,
});

// ── Type exports ──

export type CreateUserInput = z.infer<typeof CreateUserRequest>;
export type UpdateUserInput = z.infer<typeof UpdateUserRequest>;
export type UserIdParamInput = z.infer<typeof UserIdParam>;
export type UpdatePasswordInput = z.infer<typeof UpdatePasswordRequest>;


  

