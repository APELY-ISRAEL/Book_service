import { z } from 'zod';

// ── Platform Language ──

export const PlatformLanguageSchema = z.enum(['fr', 'en']);
export type PlatformLanguageType = z.infer<typeof PlatformLanguageSchema>;

// ── Platform Settings Response ──
// Single row, edited from the admin console.

export const PlatformSettingsResponse = z.object({
  id: z.string().uuid(),
  name: z.string(),
  supportEmail: z.string().email(),
  timezone: z.string(),
  language: PlatformLanguageSchema,
  maintenance: z.boolean(),
  updatedAt: z.string().datetime(),
});

// ── Platform Status Response ──
// Public subset read by the apps at startup (maintenance banner).

export const PlatformStatusResponse = z.object({
  name: z.string(),
  supportEmail: z.string().email(),
  maintenance: z.boolean(),
});

// ── Type exports ──

export type PlatformSettingsResponseType = z.infer<typeof PlatformSettingsResponse>;
export type PlatformStatusResponseType = z.infer<typeof PlatformStatusResponse>;
