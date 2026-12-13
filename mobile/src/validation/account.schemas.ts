import { z } from 'zod';

import { nameField, phoneSchema, strongPasswordField } from './fields';

/** Same rules as `PATCH /me` (the email can't be changed there). */
export const profileSchema = z
  .object({
    firstName: nameField('Prénom'),
    lastName: nameField('Nom'),
    phoneCountry: z.string(),
    phone: z.string(),
    city: z
      .string()
      .trim()
      .max(100, 'Ville : 100 caractères maximum.')
      .refine((v) => v === '' || v.length >= 2, 'Ville : 2 caractères minimum.'),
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
