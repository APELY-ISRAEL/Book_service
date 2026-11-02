import { and, avg, count, desc, eq, getTableColumns, gte, inArray, isNull, ne, or, sql, type SQL } from 'drizzle-orm';
import type { AvisEntity, AvisWithContext, IAvisRepo, NewAvis, PaginatedResult, RatingSummary, UpdateOf } from '../interfaces.js';
import type { AdminAvisListQueryInput } from '../../contracts/v1/admin/admin.management.js';
import type { AvisListQueryInput, OwnerAvisListQueryInput } from '../../contracts/v1/avis/avis.requests.js';
import type { Database } from '../../db/index.js';
import { avis, bookings, services, shops, users } from '../../db/schema.js';
import { countOf, firstOrNull, firstOrThrow, offsetOf } from './utils.js';

// Reviews removed by an admin no longer show in lists and ratings.
const notRemoved = or(isNull(avis.moderationStatus), ne(avis.moderationStatus, 'removed'));

// Moderation columns: the shop reviewed and the customer who wrote it.
const contextColumns = {
  ...getTableColumns(avis),
  shopId: shops.id,
  shopName: shops.name,
  serviceName: services.name,
  customerName: sql<string>`${users.firstName} || ' ' || ${users.lastName}`,
};

export class PgAvisRepo implements IAvisRepo {
  constructor(private db: Database) {}

  async create(data: NewAvis): Promise<AvisEntity> {
    const rows = await this.db.insert(avis).values(data).returning();
    return firstOrThrow(rows, 'avis');
  }

  async findById(id: string): Promise<AvisEntity | null> {
    const rows = await this.db.select().from(avis).where(eq(avis.id, id));
    return firstOrNull(rows);
  }

  async findByBookingId(bookingId: string): Promise<AvisEntity | null> {
    const rows = await this.db.select().from(avis).where(eq(avis.bookingId, bookingId));
    return firstOrNull(rows);
  }

  async findAll(query: AvisListQueryInput): Promise<PaginatedResult<AvisEntity>> {
    // shopId / serviceId filters go through booking → service.
    const conditions: (SQL | undefined)[] = [notRemoved];
    if (query.shopId) conditions.push(eq(services.shopId, query.shopId));
    if (query.serviceId) conditions.push(eq(bookings.serviceId, query.serviceId));
    if (query.minRating !== undefined) conditions.push(gte(avis.rating, query.minRating));
    const whereClause = and(...conditions);

    const countResult = await this.db
      .select({ value: count() })
      .from(avis)
      .innerJoin(bookings, eq(avis.bookingId, bookings.id))
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .where(whereClause);

    const rows = await this.db
      .select(getTableColumns(avis))
      .from(avis)
      .innerJoin(bookings, eq(avis.bookingId, bookings.id))
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .where(whereClause)
      .orderBy(desc(avis.createdAt))
      .limit(query.limit)
      .offset(offsetOf(query.page, query.limit));

    return {
      data: rows,
      total: countOf(countResult),
      page: query.page,
      limit: query.limit,
    };
  }

  async ratingSummary(filter: { shopId?: string | undefined; serviceId?: string | undefined; shopIds?: string[] | undefined }): Promise<RatingSummary> {
    if (filter.shopIds && filter.shopIds.length === 0) return { averageRating: null, totalReviews: 0 };
    const rows = await this.db
      .select({ average: avg(avis.rating), total: count() })
      .from(avis)
      .innerJoin(bookings, eq(avis.bookingId, bookings.id))
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .where(and(
        notRemoved,
        filter.shopId ? eq(services.shopId, filter.shopId) : undefined,
        filter.serviceId ? eq(bookings.serviceId, filter.serviceId) : undefined,
        filter.shopIds ? inArray(services.shopId, filter.shopIds) : undefined,
      ));

    const row = rows[0];
    // avg() comes back from Postgres as a numeric string (or null when no rows).
    const average = row?.average;
    return {
      averageRating: average === null || average === undefined ? null : Math.round(Number(average) * 10) / 10,
      totalReviews: row?.total ?? 0,
    };
  }

  async update(id: string, data: UpdateOf<AvisEntity>): Promise<AvisEntity | null> {
    const rows = await this.db.update(avis)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(avis.id, id))
      .returning();
    return firstOrNull(rows);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.delete(avis).where(eq(avis.id, id)).returning({ id: avis.id });
    return result.length > 0;
  }

  async findForShop(shopId: string, query: OwnerAvisListQueryInput): Promise<PaginatedResult<AvisWithContext>> {
    const whereClause = and(
      eq(shops.id, shopId),
      query.minRating !== undefined ? gte(avis.rating, query.minRating) : undefined,
    );

    const countResult = await this.db
      .select({ value: count() })
      .from(avis)
      .innerJoin(bookings, eq(avis.bookingId, bookings.id))
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .innerJoin(shops, eq(services.shopId, shops.id))
      .where(whereClause);

    const rows = await this.db
      .select(contextColumns)
      .from(avis)
      .innerJoin(bookings, eq(avis.bookingId, bookings.id))
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .innerJoin(shops, eq(services.shopId, shops.id))
      .innerJoin(users, eq(bookings.customerId, users.id))
      .where(whereClause)
      .orderBy(desc(avis.createdAt))
      .limit(query.limit)
      .offset(offsetOf(query.page, query.limit));

    return { data: rows, total: countOf(countResult), page: query.page, limit: query.limit };
  }

  async findForModeration(query: AdminAvisListQueryInput): Promise<PaginatedResult<AvisWithContext>> {
    const whereClause = and(
      eq(avis.moderationStatus, query.moderationStatus),
      query.shopId ? eq(shops.id, query.shopId) : undefined,
    );

    const countResult = await this.db
      .select({ value: count() })
      .from(avis)
      .innerJoin(bookings, eq(avis.bookingId, bookings.id))
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .innerJoin(shops, eq(services.shopId, shops.id))
      .where(whereClause);

    const rows = await this.db
      .select(contextColumns)
      .from(avis)
      .innerJoin(bookings, eq(avis.bookingId, bookings.id))
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .innerJoin(shops, eq(services.shopId, shops.id))
      .innerJoin(users, eq(bookings.customerId, users.id))
      .where(whereClause)
      .orderBy(desc(avis.reportedAt), desc(avis.createdAt))
      .limit(query.limit)
      .offset(offsetOf(query.page, query.limit));

    return {
      data: rows,
      total: countOf(countResult),
      page: query.page,
      limit: query.limit,
    };
  }

  async findWithContext(id: string): Promise<AvisWithContext | null> {
    const rows = await this.db
      .select(contextColumns)
      .from(avis)
      .innerJoin(bookings, eq(avis.bookingId, bookings.id))
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .innerJoin(shops, eq(services.shopId, shops.id))
      .innerJoin(users, eq(bookings.customerId, users.id))
      .where(eq(avis.id, id));
    return firstOrNull(rows);
  }
}
