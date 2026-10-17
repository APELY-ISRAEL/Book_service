import type { InferSelectModel } from 'drizzle-orm';
import { otpCodes } from '../db/schema.js';

export type OtpCodeEntity = InferSelectModel<typeof otpCodes>;