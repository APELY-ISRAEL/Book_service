import { and, count, desc, eq, getTableColumns, gt, gte, inArray, lt, lte, ne, sql, type SQL } from 'drizzle-orm';
import type { BookingEntity, BookingRepoQuery, BookingStatus, IBookingRepo, NewBooking, PaginatedResult, UpdateOf } from '../interfaces.js';
import type { Database } from '../../db/index.js';
import { bookings, services, shops } from '../../db/schema.js';
import { countOf, firstOrNull, firstOrThrow, offsetOf } from './utils.js';

/** Statuses that hold a time slot. */
const ACTIVE_STATUSES: BookingStatus[] = ['PENDING', 'ACCEPTED'];

export class PgBookingRepo implements IBookingRepo {
  constructor(private db: Database) {}

  async create(booking: NewBooking): Promise<BookingEntity> {
    const rows = await this.db.insert(bookings).values(booking).returning();
    return firstOrThrow(rows, 'bookings');
  }

  async createIfNoOverlap(shopId: string, booking: NewBooking): Promise<BookingEntity | null> {
    return this.db.transaction(async (tx) => {
      // Serializes concurrent bookings of the same shop until commit.
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${shopId}))`);

      const startAt = booking.startAt;
      const endAt = booking.endAt;
      const conflicts = await tx
        .select({ id: bookings.id })
        .from(bookings)
        .innerJoin(services, eq(bookings.serviceId, services.id))
        .where(and(
          eq(services.shopId, shopId),
          inArray(bookings.status, ACTIVE_STATUSES),
          lt(bookings.startAt, endAt),
          gt(bookings.endAt, startAt),
        ))
        .limit(1);
      if (conflicts.length > 0) return null;

      const rows = await tx.insert(bookings).values(booking).returning();
      return firstOrThrow(rows, 'bookings');
    });
  }

  async findById(id: string): Promise<BookingEntity | null> {
    const rows = await this.db.select().from(bookings).where(eq(bookings.id, id));
    return firstOrNull(rows);
  }

  async findAll(query: BookingRepoQuery): Promise<PaginatedResult<BookingEntity>> {
    // shopId / ownerId filters go through service → shop.
    const conditions: (SQL | undefined)[] = [];
    if (query.customerId) conditions.push(eq(bookings.customerId, query.customerId));
    if (query.ownerId) conditions.push(eq(shops.ownerId, query.ownerId));
    if (query.shopId) conditions.push(eq(services.shopId, query.shopId));
    if (query.serviceId) conditions.push(eq(bookings.serviceId, query.serviceId));
    if (query.status) conditions.push(eq(bookings.status, query.status));
    if (query.from) conditions.push(gte(bookings.startAt, new Date(query.from)));
    if (query.to) conditions.push(lte(bookings.startAt, new Date(query.to)));
    const whereClause = and(...conditions);

    const countResult = await this.db
      .select({ value: count() })
      .from(bookings)
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .innerJoin(shops, eq(services.shopId, shops.id))
      .where(whereClause);

    const rows = await this.db
      .select(getTableColumns(bookings))
      .from(bookings)
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .innerJoin(shops, eq(services.shopId, shops.id))
      .where(whereClause)
      .orderBy(desc(bookings.startAt))
      .limit(query.limit)
      .offset(offsetOf(query.page, query.limit));

    return {
      data: rows,
      total: countOf(countResult),
      page: query.page,
      limit: query.limit,
    };
  }

  async findActiveOverlapping(shopId: string, startAt: Date, endAt: Date, excludeId?: string): Promise<BookingEntity[]> {
    // Overlap of [startAt, endAt[ with [b.startAt, b.endAt[.
    return this.db
      .select(getTableColumns(bookings))
      .from(bookings)
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .where(and(
        eq(services.shopId, shopId),
        inArray(bookings.status, ACTIVE_STATUSES),
        lt(bookings.startAt, endAt),
        gt(bookings.endAt, startAt),
        excludeId ? ne(bookings.id, excludeId) : undefined,
      ))
      .orderBy(bookings.startAt);
  }

  async findShopId(bookingId: string): Promise<string | null> {
    const rows = await this.db
      .select({ shopId: services.shopId })
      .from(bookings)
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .where(eq(bookings.id, bookingId));
    return firstOrNull(rows)?.shopId ?? null;
  }

  async updateStatus(id: string, status: BookingStatus): Promise<BookingEntity | null> {
    return this.update(id, { status });
  }

  async update(id: string, data: UpdateOf<BookingEntity>): Promise<BookingEntity | null> {
    const rows = await this.db.update(bookings)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(bookings.id, id))
      .returning();
    return firstOrNull(rows);
  }

  async countAll(): Promise<number> {
    const result = await this.db.select({ value: count() }).from(bookings);
    return countOf(result);
  }

  async countStartingBetween(from: Date, to: Date): Promise<number> {
    const result = await this.db
      .select({ value: count() })
      .from(bookings)
      .where(and(gte(bookings.startAt, from), lt(bookings.startAt, to)));
    return countOf(result);
  }

  async countByStatus(): Promise<Record<BookingStatus, number>> {
    const rows = await this.db
      .select({ status: bookings.status, value: count() })
      .from(bookings)
      .groupBy(bookings.status);

    const counts: Record<BookingStatus, number> = { PENDING: 0, ACCEPTED: 0, REJECTED: 0, CANCELLED: 0, COMPLETED: 0 };
    for (const row of rows) counts[row.status] = row.value;
    return counts;
  }
}
