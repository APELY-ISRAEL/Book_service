import type { InferSelectModel } from 'drizzle-orm';
import { staffMembers } from '../db/schema.js';

export type StaffMemberEntity = InferSelectModel<typeof staffMembers>;
export type StaffRole = StaffMemberEntity['role'];