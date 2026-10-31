import { and, count, desc, eq, getTableColumns, sql, type SQL } from 'drizzle-orm';
import type { ISubscriptionRepo, NewSubscription, PaginatedResult, SubscriptionEntity, SubscriptionStatus, SubscriptionWithOwner, UpdateOf } from '../interfaces.js';
import type { AdminSubscriptionListQueryInput } from '../../contracts/v1/admin/admin.management.js';
import type { Database } from '../../db/index.js';
import { subscriptions, users } from '../../db/schema.js';
import { countOf, firstOrNull, firstOrThrow, offsetOf } from './utils.js';

export class PgSubscriptionRepo implements ISubscriptionRepo {
  constructor(private db: Database) {}

  async create(subscription: NewSubscription): Promise<SubscriptionEntity> {
    const rows = await this.db.insert(subscriptions).values(subscription).returning();
    return firstOrThrow(rows, 'subscriptions');
  }

  async findById(id: string): Promise<SubscriptionEntity | null> {
    const rows = await this.db.select().from(subscriptions).where(eq(subscriptions.id, id));
    return firstOrNull(rows);
  }

  async findByOwnerId(ownerId: string): Promise<SubscriptionEntity | null> {
    const rows = await this.db.select().from(subscriptions).where(eq(subscriptions.ownerId, ownerId));
    return firstOrNull(rows);
  }

  async findByProviderSubscriptionId(providerSubscriptionId: string): Promise<SubscriptionEntity | null> {
    const rows = await this.db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.providerSubscriptionId, providerSubscriptionId));
    return firstOrNull(rows);
  }

  async update(id: string, data: UpdateOf<SubscriptionEntity>): Promise<SubscriptionEntity | null> {
    const rows = await this.db.update(subscriptions)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(subscriptions.id, id))
      .returning();
    return firstOrNull(rows);
  }

  async findAll(query: AdminSubscriptionListQueryInput): Promise<PaginatedResult<SubscriptionWithOwner>> {
    const conditions: (SQL | undefined)[] = [];
    if (query.plan) conditions.push(eq(subscriptions.plan, query.plan));
    if (query.status) conditions.push(eq(subscriptions.status, query.status));
    const whereClause = and(...conditions);

    const countResult = await this.db
      .select({ value: count() })
      .from(subscriptions)
      .where(whereClause);

    const rows = await this.db
      .select({
        ...getTableColumns(subscriptions),
        ownerName: sql<string>`${users.firstName} || ' ' || ${users.lastName}`,
        ownerEmail: users.email,
      })
      .from(subscriptions)
      .innerJoin(users, eq(subscriptions.ownerId, users.id))
      .where(whereClause)
      .orderBy(desc(subscriptions.createdAt))
      .limit(query.limit)
      .offset(offsetOf(query.page, query.limit));

    return {
      data: rows,
      total: countOf(countResult),
      page: query.page,
      limit: query.limit,
    };
  }

  async countByStatus(): Promise<Record<SubscriptionStatus, number>> {
    const rows = await this.db
      .select({ status: subscriptions.status, value: count() })
      .from(subscriptions)
      .groupBy(subscriptions.status);

    const result: Record<SubscriptionStatus, number> = { trial: 0, active: 0, past_due: 0, canceled: 0 };
    for (const row of rows) result[row.status] = row.value;
    return result;
  }
}
