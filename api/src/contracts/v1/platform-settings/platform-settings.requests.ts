import { z } from 'zod';
import { emailField, timezoneField } from '../shared/fields.js';
import { PlatformLanguageSchema } from './platform-settings.responses.js';

// ── Update Platform Settings Request ──

export const UpdatePlatformSettingsRequest = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  supportEmail: emailField,
  timezone: timezoneField,
  language: PlatformLanguageSchema,
  maintenance: z.boolean(),
}).partial().strict();

// ── Type exports ──

export type UpdatePlatformSettingsInput = z.infer<typeof UpdatePlatformSettingsRequest>;
