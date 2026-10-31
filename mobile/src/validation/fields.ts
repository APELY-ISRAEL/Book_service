import { parsePhoneNumberFromString, type CountryCode } from 'libphonenumber-js/max';
import { z } from 'zod';

/** Same rules as api/src/contracts/v1/shared/fields.ts, with French messages. */

export const emailField = z
  .string()
  .trim()
  .min(1, "L'adresse e-mail est requise.")
  .email('Adresse e-mail invalide.')
  .toLowerCase();

export const nameField = (label: string) =>
  z.string().trim().min(2, `${label} : 2 caractères minimum.`).max(50, `${label} : 50 caractères maximum.`);

/**
 * Checks `phone` (national number) against the country picked in `phoneCountry`.
 * Any country: only the length has to fit, like the API (`isPossible`).
 */
export function phoneSchema(v: { phone: string; phoneCountry: string }, ctx: z.RefinementCtx) {
  if (!v.phone.trim()) {
    ctx.addIssue({ code: 'custom', path: ['phone'], message: 'Le numéro de portable est requis.' });
    return;
  }
  const phone = parsePhoneNumberFromString(v.phone, v.phoneCountry as CountryCode);
  if (!phone?.isPossible()) {
    ctx.addIssue({ code: 'custom', path: ['phone'], message: 'Numéro de portable invalide.' });
  }
}

export const otpField = z.string().regex(/^\d{6}$/, 'Le code doit contenir 6 chiffres.');

/** Each rule is also displayed live by the password strength meter. */
export const PASSWORD_RULES = [
  { id: 'length', label: '8 caractères', test: (v: string) => v.length >= 8 },
  { id: 'upper', label: 'Majuscule', test: (v: string) => /[A-Z]/.test(v) },
  { id: 'lower', label: 'Minuscule', test: (v: string) => /[a-z]/.test(v) },
  { id: 'digit', label: 'Chiffre', test: (v: string) => /[0-9]/.test(v) },
  { id: 'special', label: 'Caractère spécial', test: (v: string) => /[^A-Za-z0-9]/.test(v) },
] as const;

export const strongPasswordField = z
  .string()
  .refine((v) => PASSWORD_RULES.every((rule) => rule.test(v)), 'Le mot de passe ne respecte pas tous les critères.');

export const passwordWithConfirmSchema = z
  .object({
    password: strongPasswordField,
    confirmPassword: z.string().min(1, 'Confirmez votre mot de passe.'),
  })
  .refine(
    (data) => data.password === data.confirmPassword,
    {
      message: 'Les mots de passe ne correspondent pas.',
      path: ['confirmPassword'],
    }
  );