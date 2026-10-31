import type { InferSelectModel } from 'drizzle-orm';
import { serviceStaff } from '../db/schema.js';

export type ServiceStaffEntity = InferSelectModel<typeof serviceStaff>;