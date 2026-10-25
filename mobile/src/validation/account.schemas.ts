import { z } from 'zod';

import { emailField, nameField, phoneSchema, strongPasswordField } from './fields';

export const profileSchema = z
  .object({
    firstName: nameField('Prénom'),
    lastName: nameField('Nom'),
    email: emailField,
    phoneCountry: z.string(),
    phone: z.string(),
  })
  .superRefine(phoneSchema);

/** Same rules as `PATCH /me/password`. */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Saisissez votre mot de passe actuel.'),
    newPassword: strongPasswordField,
    confirmPassword: z.string().min(1, 'Confirmez votre mot de passe.'),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas.',
    path: ['confirmPassword'],
  })
  .refine((v) => v.newPassword !== v.currentPassword, {
    message: "Le nouveau mot de passe doit être différent de l'actuel.",
    path: ['newPassword'],
  });

export type ProfileForm = z.infer<typeof profileSchema>;
export type ChangePasswordForm = z.infer<typeof changePasswordSchema>;
