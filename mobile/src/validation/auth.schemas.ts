import { z } from "zod";

import {
  emailField,
  nameField,
  phoneSchema,
  otpField,
  strongPasswordField,
} from "./fields";

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Le mot de passe est requis."),
  remember: z.boolean(),
});

export const registerSchema = z
  .object({
    firstName: nameField("Prénom"),
    lastName: nameField("Nom"),
    email: emailField,
    phoneCountry: z.string(),
    phone: z.string(),
    password: strongPasswordField,
    confirmPassword: z.string().min(1, "Confirmez votre mot de passe."),
    acceptReminders: z.boolean(),
    acceptTerms: z
      .boolean()
      .refine((v) => v, "Vous devez accepter les CGU pour continuer."),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
  })
  .superRefine(phoneSchema);

export const otpSchema = z.object({
  code: otpField,
});

export const forgotPasswordSchema = z.object({
  email: emailField,
});

export const resetPasswordSchema = z
  .object({
    newPassword: strongPasswordField,
    confirmPassword: z.string().min(1, "Confirmez votre mot de passe."),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
  });

export type LoginForm = z.infer<typeof loginSchema>;
export type RegisterForm = z.infer<typeof registerSchema>;
export type OtpForm = z.infer<typeof otpSchema>;
export type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;
