import type { InferSelectModel } from 'drizzle-orm';
import { adminTokens } from '../db/schema.js';

/**
 * Admin token entity — single-use activation / password-reset tokens.
 * Only the SHA-256 hash of the raw token is persisted (see admin_tokens table).
 */
export type AdminTokenEntity = InferSelectModel<typeof adminTokens>;
export type AdminTokenPurpose = AdminTokenEntity['purpose'];