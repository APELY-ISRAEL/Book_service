import type { InferSelectModel } from 'drizzle-orm';
import { payments } from '../db/schema.js';

export type PaymentEntity = InferSelectModel<typeof payments>;
export type PaymentMethod = PaymentEntity['method'];
export type PaymentSource = PaymentEntity['source'];