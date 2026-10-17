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

export const phoneRegex = /^\+[1-9]\d{1,14}$/;

export const phoneSchema = z.string().regex(phoneRegex, 'Phone number must be valid for its country');

// ── One-time codes ──

export const otpCode = z.string().regex(/^\d{6}$/, 'OTP must be 6 digits');