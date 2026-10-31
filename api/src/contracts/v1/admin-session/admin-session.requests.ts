import { z } from 'zod';
import { uuidId } from '../shared/fields.js';

// /admin/me/sessions — list the caller's open sessions, revoke one
// (DELETE /:id) or all the others (DELETE /, keeps the current one).

// ── Admin Session ID Param ──

export const AdminSessionIdParam = z.object({
  id: uuidId('session ID'),
});

// ── Type exports ──

export type AdminSessionIdParamInput = z.infer<typeof AdminSessionIdParam>;
