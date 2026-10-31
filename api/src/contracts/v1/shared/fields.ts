import { parsePhoneNumberFromString } from 'libphonenumber-js';
import z from "zod";


export const uuidId = (label = 'ID') => z.string().uuid(`Invalid ${label}`);

// ── Email ──
export const emailField = z.string().email('Invalid email address').toLowerCase();

// ── Names ──

export const nameField = (label: string) => z.string().trim().min(2, `${label} must be at least 2 characters`).max(50);

// ── Passwords ──

export const passwordField = z.string().min(8, 'Password must be at least 8 characters');

/* Strong password with complexity requirements (e.g. self-service signup) */
export const strongPassword = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

// ── Phone ──

/*
 * Any country, as long as it starts with its calling code ("+228 90 12 34 56", "0033 6…").
 * Spaces, dashes, dots and parentheses are accepted; the value is stored in E.164 ("+22890123456").
 */
export const phoneSchema = z
  .string()
  .trim()
  .transform((value) => parsePhoneNumberFromString(value.replace(/^00/, '+')))
  .refine((phone) => phone !== undefined && phone.isPossible(), {
    message: 'Invalid phone number: include the country code, e.g. +33 6 12 34 56 78 or +228 90 12 34 56',
  })
  .transform((phone) => phone!.number as string);

// ── One-time codes ──

export const otpCode = z.string().regex(/^\d{6}$/, 'OTP must be 6 digits');

// ── Text ──

export const optionalText = (max: number) => z.string().trim().max(max);

// ── Date / time ──

/* Time of day, "HH:MM" or "HH:MM:SS" (Postgres `time`). */
export const timeField = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, 'Time must be in HH:MM or HH:MM:SS format');

/* Calendar date, "YYYY-MM-DD" (Postgres `date`). */
export const dateField = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format');

export const datetimeField = z.string().datetime({ offset: true, message: 'Invalid ISO datetime' });

/* Normalizes "HH:MM" to "HH:MM:SS" so times compare lexicographically. */
export const normalizeTime = (value: string) => (value.length === 5 ? `${value}:00` : value);

// ── Money / geo ──

export const priceField = z.number().nonnegative('Price must be positive').max(99_999_999.99);

export const latitudeField = z.number().min(-90).max(90);
export const longitudeField = z.number().min(-180).max(180);

// ── Query helpers ──

/* Query-string boolean: "true"/"false" (z.coerce.boolean would turn "false" into true). */
export const booleanQuery = z.enum(['true', 'false']).transform((value) => value === 'true');

// ── Uploads ──

export const imageContentType = z.enum(['image/jpeg', 'image/png', 'image/webp'], {
  message: 'contentType must be image/jpeg, image/png or image/webp',
});

// ── Misc ──

/* Hex color, e.g. "#0B8A78" (staff color in the agenda). */
export const hexColorField = z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a hex value like #0B8A78');

/* ISO 4217 currency code, e.g. "EUR", "XOF". */
export const currencyField = z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, 'Currency must be a 3-letter ISO code');

/* IANA time zone, e.g. "Europe/Paris", "Africa/Lome". */
export const timezoneField = z.string().refine((value) => {
  try {
    new Intl.DateTimeFormat('en', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}, { message: 'Invalid time zone' });
