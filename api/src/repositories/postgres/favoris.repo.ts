import { and, desc, eq } from 'drizzle-orm';
import type { FavorisEntity, IFavorisRepo } from '../interfaces.js';
import type { Database } from '../../db/index.js';
import { favoris } from '../../db/schema.js';
import { firstOrNull, firstOrThrow } from './utils.js';

export class PgFavorisRepo implements IFavorisRepo {
  constructor(private db: Database) {}

  async add(userId: string, shopId: string): Promise<FavorisEntity> {
    const inserted = await this.db
      .insert(favoris)
      .values({ userId, shopId })
      .onConflictDoNothing({ target: [favoris.userId, favoris.shopId] })
      .returning();
    const created = firstOrNull(inserted);
    if (created) return created;

    // Already a favorite: return the existing row.
    const existing = await this.db
      .select()
      .from(favoris)
      .where(and(eq(favoris.userId, userId), eq(favoris.shopId, shopId)));
    return firstOrThrow(existing, 'favoris');
  }

  async remove(userId: string, shopId: string): Promise<boolean> {
    const result = await this.db
      .delete(favoris)
      .where(and(eq(favoris.userId, userId), eq(favoris.shopId, shopId)))
      .returning({ id: favoris.id });
    return result.length > 0;
  }

  async exists(userId: string, shopId: string): Promise<boolean> {
    const rows = await this.db
      .select({ id: favoris.id })
      .from(favoris)
      .where(and(eq(favoris.userId, userId), eq(favoris.shopId, shopId)))
      .limit(1);
    return rows.length > 0;
  }

  async findByUserId(userId: string): Promise<FavorisEntity[]> {
    return this.db
      .select()
      .from(favoris)
      .where(eq(favoris.userId, userId))
      .orderBy(desc(favoris.createdAt));
  }
}
