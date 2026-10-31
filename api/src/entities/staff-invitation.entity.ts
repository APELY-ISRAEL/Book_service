import type { InferSelectModel } from 'drizzle-orm';
import { staffInvitations } from '../db/schema.js';

export type StaffInvitationEntity = InferSelectModel<typeof staffInvitations>;