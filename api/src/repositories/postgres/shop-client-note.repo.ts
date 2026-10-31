import { and, eq, inArray } from 'drizzle-orm';
import type { IShopClientNoteRepo, ShopClientNoteEntity } from '../interfaces.js';
import type { Database } from '../../db/index.js';
import { shopClientNotes } from '../../db/schema.js';
import { firstOrNull, firstOrThrow } from './utils.js';

export class PgShopClientNoteRepo implements IShopClientNoteRepo {
  constructor(private db: Database) {}

  async find(shopId: string, userId: string): Promise<ShopClientNoteEntity | null> {
    const rows = await this.db
      .select()
      .from(shopClientNotes)
      .where(and(eq(shopClientNotes.shopId, shopId), eq(shopClientNotes.userId, userId)));
    return firstOrNull(rows);
  }

  async findForUsers(shopId: string, userIds: string[]): Promise<Map<string, string>> {
    if (userIds.length === 0) return new Map();
    const rows = await this.db
      .select({ userId: shopClientNotes.userId, note: shopClientNotes.note })
      .from(shopClientNotes)
      .where(and(eq(shopClientNotes.shopId, shopId), inArray(shopClientNotes.userId, userIds)));
    return new Map(rows.map((row) => [row.userId, row.note]));
  }

  async upsert(shopId: string, userId: string, note: string): Promise<ShopClientNoteEntity> {
    const rows = await this.db
      .insert(shopClientNotes)
      .values({ shopId, userId, note })
      .onConflictDoUpdate({
        target: [shopClientNotes.shopId, shopClientNotes.userId],
        set: { note, updatedAt: new Date() },
      })
      .returning();
    return firstOrThrow(rows, 'shop_client_notes');
  }

  async delete(shopId: string, userId: string): Promise<boolean> {
    const result = await this.db
      .delete(shopClientNotes)
      .where(and(eq(shopClientNotes.shopId, shopId), eq(shopClientNotes.userId, userId)))
      .returning({ userId: shopClientNotes.userId });
    return result.length > 0;
  }
}
