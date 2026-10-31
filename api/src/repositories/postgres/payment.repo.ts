import { and, count, desc, eq, gte, inArray, lt, lte, sql, type SQL } from 'drizzle-orm';
import type { IPaymentRepo, NewPayment, PaginatedResult, PaymentEntity, PaymentMethod, PaymentSummary, UpdateOf } from '../interfaces.js';
import type { PaymentListQueryInput } from '../../contracts/v1/payment/payment.requests.js';
import type { Database } from '../../db/index.js';
import { payments, staffMembers } from '../../db/schema.js';
import { countOf, firstOrNull, firstOrThrow, offsetOf } from './utils.js';

// numeric sum comes back as a string: coalesce + mapWith gives a number (0 when no rows).
const totalAmount = sql<number>`coalesce(sum(${payments.amount}), 0)`.mapWith(Number);

export class PgPaymentRepo implements IPaymentRepo {
  constructor(private db: Database) {}

  async create(payment: NewPayment): Promise<PaymentEntity> {
    const rows = await this.db.insert(payments).values(payment).returning();
    return firstOrThrow(rows, 'payments');
  }

  async findById(id: string): Promise<PaymentEntity | null> {
    const rows = await this.db.select().from(payments).where(eq(payments.id, id));
    return firstOrNull(rows);
  }

  async findByBookingId(bookingId: string): Promise<PaymentEntity | null> {
    const rows = await this.db.select().from(payments).where(eq(payments.bookingId, bookingId)).limit(1);
    return firstOrNull(rows);
  }

  async findByShopId(shopId: string, query: PaymentListQueryInput): Promise<PaginatedResult<PaymentEntity>> {
    const conditions: (SQL | undefined)[] = [eq(payments.shopId, shopId)];
    if (query.from) conditions.push(gte(payments.paidAt, new Date(query.from)));
    if (query.to) conditions.push(lte(payments.paidAt, new Date(query.to)));
    if (query.method) conditions.push(eq(payments.method, query.method));
    if (query.source) conditions.push(eq(payments.source, query.source));
    if (query.staffId) conditions.push(eq(payments.staffId, query.staffId));
    const whereClause = and(...conditions);

    const countResult = await this.db
      .select({ value: count() })
      .from(payments)
      .where(whereClause);

    const rows = await this.db
      .select()
      .from(payments)
      .where(whereClause)
      .orderBy(desc(payments.paidAt))
      .limit(query.limit)
      .offset(offsetOf(query.page, query.limit));

    return {
      data: rows,
      total: countOf(countResult),
      page: query.page,
      limit: query.limit,
    };
  }

  async update(id: string, data: UpdateOf<PaymentEntity>): Promise<PaymentEntity | null> {
    const rows = await this.db.update(payments)
      .set(data)
      .where(eq(payments.id, id))
      .returning();
    return firstOrNull(rows);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.delete(payments).where(eq(payments.id, id)).returning({ id: payments.id });
    return result.length > 0;
  }

  async summary(shopId: string, from: Date, to: Date): Promise<PaymentSummary> {
    const inPeriod = and(eq(payments.shopId, shopId), gte(payments.paidAt, from), lt(payments.paidAt, to));

    const byMethodRows = await this.db
      .select({ method: payments.method, total: totalAmount, value: count() })
      .from(payments)
      .where(inPeriod)
      .groupBy(payments.method);

    const byStaff = await this.db
      .select({ staffId: payments.staffId, name: staffMembers.name, total: totalAmount, count: count() })
      .from(payments)
      .leftJoin(staffMembers, eq(payments.staffId, staffMembers.id))
      .where(inPeriod)
      .groupBy(payments.staffId, staffMembers.name);

    const byMethod: Record<PaymentMethod, number> = { cash: 0, card: 0, mobile: 0, transfer: 0 };
    let total = 0;
    let paymentsCount = 0;
    for (const row of byMethodRows) {
      byMethod[row.method] = row.total;
      total += row.total;
      paymentsCount += row.value;
    }

    return { total, count: paymentsCount, byMethod, byStaff };
  }

  async totalForShops(shopIds: string[], from: Date, to: Date): Promise<number> {
    if (shopIds.length === 0) return 0;
    const rows = await this.db
      .select({ total: totalAmount })
      .from(payments)
      .where(and(inArray(payments.shopId, shopIds), gte(payments.paidAt, from), lt(payments.paidAt, to)));
    return rows[0]?.total ?? 0;
  }
}
