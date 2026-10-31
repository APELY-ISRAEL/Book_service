import { and, desc, eq, gte, inArray, lte, or } from 'drizzle-orm';
import type { ISlotAlertRepo, NewSlotAlert, SlotAlertEntity, UpdateOf } from '../interfaces.js';
import type { SlotAlertListQueryInput } from '../../contracts/v1/slot-alert/slot-alert.requests.js';
import type { Database } from '../../db/index.js';
import { slotAlerts } from '../../db/schema.js';
import { firstOrNull, firstOrThrow } from './utils.js';

export class PgSlotAlertRepo implements ISlotAlertRepo {
  constructor(private db: Database) {}

  async create(alert: NewSlotAlert): Promise<SlotAlertEntity> {
    const rows = await this.db.insert(slotAlerts).values(alert).returning();
    return firstOrThrow(rows, 'slot_alerts');
  }

  async findById(id: string): Promise<SlotAlertEntity | null> {
    const rows = await this.db.select().from(slotAlerts).where(eq(slotAlerts.id, id));
    return firstOrNull(rows);
  }

  async findByUserId(userId: string, query: SlotAlertListQueryInput = {}): Promise<SlotAlertEntity[]> {
    return this.db
      .select()
      .from(slotAlerts)
      .where(and(
        eq(slotAlerts.userId, userId),
        query.isActive !== undefined ? eq(slotAlerts.isActive, query.isActive) : undefined,
      ))
      .orderBy(desc(slotAlerts.createdAt));
  }

  async findMatching(shopId: string, serviceId: string, date: string): Promise<SlotAlertEntity[]> {
    return this.db
      .select()
      .from(slotAlerts)
      .where(and(
        eq(slotAlerts.isActive, true),
        lte(slotAlerts.dateFrom, date),
        gte(slotAlerts.dateTo, date),
        or(eq(slotAlerts.shopId, shopId), eq(slotAlerts.serviceId, serviceId)),
      ));
  }

  async markNotified(ids: string[]): Promise<void> {
    if (ids.length === 0) return;
    await this.db.update(slotAlerts)
      .set({ lastNotifiedAt: new Date() })
      .where(inArray(slotAlerts.id, ids));
  }

  async update(id: string, data: UpdateOf<SlotAlertEntity>): Promise<SlotAlertEntity | null> {
    const rows = await this.db.update(slotAlerts)
      .set(data)
      .where(eq(slotAlerts.id, id))
      .returning();
    return firstOrNull(rows);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.delete(slotAlerts).where(eq(slotAlerts.id, id)).returning({ id: slotAlerts.id });
    return result.length > 0;
  }
}
