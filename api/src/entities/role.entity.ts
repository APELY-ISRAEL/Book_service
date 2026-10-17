import type { InferSelectModel } from 'drizzle-orm';
import { roles } from '../db/schema.js';

/**
 * Role entity — represents a role stored in the database.
 */
export type RoleEntity = InferSelectModel<typeof roles>;
export type RoleName = RoleEntity['name'];