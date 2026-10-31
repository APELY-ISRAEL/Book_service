import { and, asc, eq, isNull, sql } from 'drizzle-orm';
import type { AvailabilityEntity, DayOfWeek, IAvailabilityRepo, NewAvailability, UpdateOf } from '../interfaces.js';
import type { AvailabilityListQueryInput } from '../../contracts/v1/availability/availability.requests.js';
import type { Database } from '../../db/index.js';
import { availabilitys } from '../../db/schema.js';
import { firstOrNull, firstOrThrow } from './utils.js';

// Weekday order for sorting (text column: alphabetical order would be wrong).
const dayOrder = sql`array_position(array['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'], ${availabilitys.dayOfWeek}::text)`;

export class PgAvailabilityRepo implements IAvailabilityRepo {
  constructor(private db: Database) {}

  async create(availability: NewAvailability): Promise<AvailabilityEntity> {
    const rows = await this.db.insert(availabilitys).values(availability).returning();
    return firstOrThrow(rows, 'availabilitys');
  }

  async findById(id: string): Promise<AvailabilityEntity | null> {
    const rows = await this.db.select().from(availabilitys).where(eq(availabilitys.id, id));
    return firstOrNull(rows);
  }

  async findByShopId(shopId: string, query: AvailabilityListQueryInput = {}): Promise<AvailabilityEntity[]> {
    return this.db
      .select()
      .from(availabilitys)
      .where(and(
        eq(availabilitys.shopId, shopId),
        query.staffId ? eq(availabilitys.staffId, query.staffId) : undefined,
        query.dayOfWeek ? eq(availabilitys.dayOfWeek, query.dayOfWeek) : undefined,
        query.specificDate ? eq(availabilitys.specificDate, query.specificDate) : undefined,
        query.isActive !== undefined ? eq(availabilitys.isActive, query.isActive) : undefined,
      ))
      .orderBy(asc(availabilitys.specificDate), dayOrder, asc(availabilitys.startTime));
  }

  async findForDate(shopId: string, date: string, dayOfWeek: DayOfWeek, staffId: string | null = null): Promise<AvailabilityEntity[]> {
    // Hours of one professional, or of the whole shop (rows without staff).
    const owner = staffId ? eq(availabilitys.staffId, staffId) : isNull(availabilitys.staffId);

    const overrides = await this.db
      .select()
      .from(availabilitys)
      .where(and(
        eq(availabilitys.shopId, shopId),
        owner,
        eq(availabilitys.specificDate, date),
      ))
      .orderBy(asc(availabilitys.startTime));
    // Any row for that date overrides the week; inactive-only rows = closed that day.
    if (overrides.length > 0) return overrides.filter((slot) => slot.isActive);

    return this.db
      .select()
      .from(availabilitys)
      .where(and(
        eq(availabilitys.shopId, shopId),
        owner,
        eq(availabilitys.dayOfWeek, dayOfWeek),
        isNull(availabilitys.specificDate),
        eq(availabilitys.isActive, true),
      ))
      .orderBy(asc(availabilitys.startTime));
  }

  async update(id: string, data: UpdateOf<AvailabilityEntity>): Promise<AvailabilityEntity | null> {
    const rows = await this.db.update(availabilitys)
      .set(data)
      .where(eq(availabilitys.id, id))
      .returning();
    return firstOrNull(rows);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.delete(availabilitys).where(eq(availabilitys.id, id)).returning({ id: availabilitys.id });
    return result.length > 0;
  }
}
