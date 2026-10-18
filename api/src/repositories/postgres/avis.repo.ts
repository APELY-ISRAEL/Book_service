import { and, avg, count, desc, eq, getTableColumns, gte, type SQL } from 'drizzle-orm';
import type { AvisEntity, IAvisRepo, NewAvis, PaginatedResult, RatingSummary, UpdateOf } from '../interfaces.js';
import type { AvisListQueryInput } from '../../contracts/v1/avis/avis.requests.js';
import type { Database } from '../../db/index.js';
import { avis, bookings, services } from '../../db/schema.js';
import { countOf, firstOrNull, firstOrThrow, offsetOf } from './utils.js';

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
    const conditions: (SQL | undefined)[] = [];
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

  async ratingSummary(filter: { shopId?: string | undefined; serviceId?: string | undefined }): Promise<RatingSummary> {
    const rows = await this.db
      .select({ average: avg(avis.rating), total: count() })
      .from(avis)
      .innerJoin(bookings, eq(avis.bookingId, bookings.id))
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .where(and(
        filter.shopId ? eq(services.shopId, filter.shopId) : undefined,
        filter.serviceId ? eq(bookings.serviceId, filter.serviceId) : undefined,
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
}
