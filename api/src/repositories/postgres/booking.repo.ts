import { and, asc, count, countDistinct, desc, eq, getTableColumns, gt, gte, ilike, inArray, lt, lte, ne, or, sql, type SQL } from 'drizzle-orm';
import type { AdminBookingRow, AgendaBookingRow, AgendaFilter, BookingEntity, BookingRepoQuery, BookingStats, BookingStatus, IBookingRepo, NewBooking, PaginatedResult, ShopClientRow, UpdateOf } from '../interfaces.js';
import type { AdminBookingListQueryInput } from '../../contracts/v1/admin/admin.management.js';
import type { ShopClientListQueryInput } from '../../contracts/v1/proprietaire/proprietaire.requests.js';
import type { Database } from '../../db/index.js';
import { bookings, services, shops, staffMembers, users } from '../../db/schema.js';
import { countOf, firstOrNull, firstOrThrow, offsetOf } from './utils.js';

/** Statuses that hold a time slot. */
const ACTIVE_STATUSES: BookingStatus[] = ['PENDING', 'ACCEPTED'];

// ── Agenda ──
// Booking + client, service and professional (left join: no preference = null staff).

const agendaColumns = {
  booking: bookings,
  customer: {
    id: users.id,
    firstName: users.firstName,
    lastName: users.lastName,
    phone: users.phone,
    avatarKey: users.avatarKey,
  },
  service: {
    id: services.id,
    name: services.name,
    durationMinutes: services.durationMinutes,
  },
  staff: {
    id: staffMembers.id,
    name: staffMembers.name,
    color: staffMembers.color,
  },
};

type AgendaSelect = {
  booking: BookingEntity;
  customer: AgendaBookingRow['customer'];
  service: AgendaBookingRow['service'];
  staff: AgendaBookingRow['staff'];
};

const toAgendaRow = ({ booking, customer, service, staff }: AgendaSelect): AgendaBookingRow => ({
  ...booking,
  customer,
  service,
  staff,
});

// ── Shop clients ──
// Aggregates over one client's bookings in a shop (GROUP BY user).

const lastBookingAt = sql`max(${bookings.startAt})`;
const visitsCount = sql<number>`count(*) filter (where ${bookings.status} = 'COMPLETED')`.mapWith(Number);
const totalSpent = sql<number>`coalesce(sum(${bookings.priceAtBooking}) filter (where ${bookings.status} = 'COMPLETED'), 0)`.mapWith(Number);

const clientColumns = {
  userId: users.id,
  firstName: users.firstName,
  lastName: users.lastName,
  email: users.email,
  phone: users.phone,
  avatarKey: users.avatarKey,
  visitsCount,
  cancelledCount: sql<number>`count(*) filter (where ${bookings.status} = 'CANCELLED')`.mapWith(Number),
  totalSpent,
  lastVisitAt: sql<Date | null>`max(${bookings.startAt}) filter (where ${bookings.status} = 'COMPLETED')`.mapWith(bookings.startAt),
  nextBookingAt: sql<Date | null>`min(${bookings.startAt}) filter (where ${bookings.status} in ('PENDING', 'ACCEPTED') and ${bookings.startAt} > now())`.mapWith(bookings.startAt),
};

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
    if (query.staffId) conditions.push(eq(bookings.staffId, query.staffId));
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

  async findAgenda(shopId: string, from: Date, to: Date, filter: AgendaFilter = {}): Promise<AgendaBookingRow[]> {
    const rows = await this.db
      .select(agendaColumns)
      .from(bookings)
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .innerJoin(users, eq(bookings.customerId, users.id))
      .leftJoin(staffMembers, eq(bookings.staffId, staffMembers.id))
      .where(and(
        eq(services.shopId, shopId),
        gte(bookings.startAt, from),
        lt(bookings.startAt, to),
        filter.staffId ? eq(bookings.staffId, filter.staffId) : undefined,
        filter.customerId ? eq(bookings.customerId, filter.customerId) : undefined,
        filter.status ? eq(bookings.status, filter.status) : undefined,
      ))
      .orderBy(asc(bookings.startAt));
    return rows.map(toAgendaRow);
  }

  async findAllForAdmin(query: AdminBookingListQueryInput): Promise<PaginatedResult<AdminBookingRow>> {
    const conditions: (SQL | undefined)[] = [];
    if (query.status) conditions.push(eq(bookings.status, query.status));
    if (query.search) {
      const search = `%${query.search}%`;
      conditions.push(or(ilike(users.firstName, search), ilike(users.lastName, search), ilike(users.email, search), ilike(shops.name, search)));
    }
    const whereClause = and(...conditions);

    const countResult = await this.db
      .select({ value: count() })
      .from(bookings)
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .innerJoin(shops, eq(services.shopId, shops.id))
      .innerJoin(users, eq(bookings.customerId, users.id))
      .where(whereClause);

    const rows = await this.db
      .select({
        id: bookings.id,
        clientName: sql<string>`${users.firstName} || ' ' || ${users.lastName}`,
        shopName: shops.name,
        serviceName: services.name,
        startAt: bookings.startAt,
        status: bookings.status,
      })
      .from(bookings)
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .innerJoin(shops, eq(services.shopId, shops.id))
      .innerJoin(users, eq(bookings.customerId, users.id))
      .where(whereClause)
      .orderBy(desc(bookings.startAt))
      .limit(query.limit)
      .offset(offsetOf(query.page, query.limit));

    return { data: rows, total: countOf(countResult), page: query.page, limit: query.limit };
  }

  async findUpcoming(shopIds: string[], limit: number): Promise<AgendaBookingRow[]> {
    if (shopIds.length === 0) return [];
    const rows = await this.db
      .select(agendaColumns)
      .from(bookings)
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .innerJoin(users, eq(bookings.customerId, users.id))
      .leftJoin(staffMembers, eq(bookings.staffId, staffMembers.id))
      .where(and(
        inArray(services.shopId, shopIds),
        inArray(bookings.status, ACTIVE_STATUSES),
        gte(bookings.startAt, new Date()),
      ))
      .orderBy(asc(bookings.startAt))
      .limit(limit);
    return rows.map(toAgendaRow);
  }

  async findShopClients(shopId: string, query: ShopClientListQueryInput): Promise<PaginatedResult<ShopClientRow>> {
    const search = query.search ? `%${query.search}%` : undefined;
    const whereClause = and(
      eq(services.shopId, shopId),
      search
        ? or(ilike(users.firstName, search), ilike(users.lastName, search), ilike(users.email, search), ilike(users.phone, search))
        : undefined,
    );

    const countResult = await this.db
      .select({ value: countDistinct(bookings.customerId) })
      .from(bookings)
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .innerJoin(users, eq(bookings.customerId, users.id))
      .where(whereClause);

    const orderBy = {
      lastVisit: [sql`${lastBookingAt} desc`],
      visits: [sql`${visitsCount} desc`, sql`${lastBookingAt} desc`],
      spent: [sql`${totalSpent} desc`, sql`${lastBookingAt} desc`],
      name: [asc(users.lastName), asc(users.firstName)],
    }[query.sort];

    const rows = await this.db
      .select(clientColumns)
      .from(bookings)
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .innerJoin(users, eq(bookings.customerId, users.id))
      .where(whereClause)
      .groupBy(users.id)
      .orderBy(...orderBy)
      .limit(query.limit)
      .offset(offsetOf(query.page, query.limit));

    return {
      data: rows,
      total: countOf(countResult),
      page: query.page,
      limit: query.limit,
    };
  }

  async findShopClient(shopId: string, userId: string): Promise<ShopClientRow | null> {
    const rows = await this.db
      .select(clientColumns)
      .from(bookings)
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .innerJoin(users, eq(bookings.customerId, users.id))
      .where(and(eq(services.shopId, shopId), eq(bookings.customerId, userId)))
      .groupBy(users.id);
    return firstOrNull(rows);
  }

  async statsForShops(shopIds: string[], from: Date, to: Date): Promise<BookingStats> {
    if (shopIds.length === 0) return { total: 0, pending: 0, cancelled: 0, bookedMinutes: 0 };

    const rows = await this.db
      .select({
        total: count(),
        pending: sql<number>`count(*) filter (where ${bookings.status} = 'PENDING')`.mapWith(Number),
        cancelled: sql<number>`count(*) filter (where ${bookings.status} = 'CANCELLED')`.mapWith(Number),
        bookedMinutes: sql<number>`coalesce(sum(extract(epoch from ${bookings.endAt} - ${bookings.startAt}) / 60)
          filter (where ${bookings.status} in ('PENDING', 'ACCEPTED', 'COMPLETED')), 0)`.mapWith(Number),
      })
      .from(bookings)
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .where(and(
        inArray(services.shopId, shopIds),
        gte(bookings.startAt, from),
        lt(bookings.startAt, to),
      ));

    return rows[0] ?? { total: 0, pending: 0, cancelled: 0, bookedMinutes: 0 };
  }

  async countNewClients(shopIds: string[], from: Date, to: Date): Promise<number> {
    if (shopIds.length === 0) return 0;

    // A client is new in the period when their very first booking in these shops falls in it.
    // ISO strings + cast: postgres-js can't bind a Date inside a raw `sql` fragment.
    const rows = await this.db
      .select({ customerId: bookings.customerId })
      .from(bookings)
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .where(inArray(services.shopId, shopIds))
      .groupBy(bookings.customerId)
      .having(and(
        sql`min(${bookings.startAt}) >= ${from.toISOString()}::timestamptz`,
        sql`min(${bookings.startAt}) < ${to.toISOString()}::timestamptz`,
      ));
    return rows.length;
  }
}
