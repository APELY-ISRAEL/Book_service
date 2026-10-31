import type { InferSelectModel } from 'drizzle-orm';
import { auditLogs } from '../db/schema.js';

export type AuditLogEntity = InferSelectModel<typeof auditLogs>;