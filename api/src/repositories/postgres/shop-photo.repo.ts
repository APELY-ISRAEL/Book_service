import { and, asc, count, eq, max, ne } from 'drizzle-orm';
import type { IShopPhotoRepo, NewShopPhoto, ShopPhotoEntity, UpdateOf } from '../interfaces.js';
import type { Database } from '../../db/index.js';
import { photosshops } from '../../db/schema.js';
import { countOf, firstOrNull, firstOrThrow } from './utils.js';

export class PgShopPhotoRepo implements IShopPhotoRepo {
  constructor(private db: Database) {}

  async create(photo: NewShopPhoto): Promise<ShopPhotoEntity> {
    // A new primary photo demotes the previous one.
    return this.db.transaction(async (tx) => {
      if (photo.isPrimary) {
        await tx.update(photosshops)
          .set({ isPrimary: false })
          .where(and(eq(photosshops.shopId, photo.shopId), eq(photosshops.isPrimary, true)));
      }
      const rows = await tx.insert(photosshops).values(photo).returning();
      return firstOrThrow(rows, 'photos_shops');
    });
  }

  async findById(id: string): Promise<ShopPhotoEntity | null> {
    const rows = await this.db.select().from(photosshops).where(eq(photosshops.id, id));
    return firstOrNull(rows);
  }

  async findByShopId(shopId: string): Promise<ShopPhotoEntity[]> {
    return this.db
      .select()
      .from(photosshops)
      .where(eq(photosshops.shopId, shopId))
      .orderBy(asc(photosshops.position), asc(photosshops.createdAt));
  }

  async findPrimaryByShopId(shopId: string): Promise<ShopPhotoEntity | null> {
    const rows = await this.db
      .select()
      .from(photosshops)
      .where(and(eq(photosshops.shopId, shopId), eq(photosshops.isPrimary, true)))
      .limit(1);
    return firstOrNull(rows);
  }

  async countByShopId(shopId: string): Promise<number> {
    const result = await this.db
      .select({ value: count() })
      .from(photosshops)
      .where(eq(photosshops.shopId, shopId));
    return countOf(result);
  }

  async nextPosition(shopId: string): Promise<number> {
    const rows = await this.db
      .select({ value: max(photosshops.position) })
      .from(photosshops)
      .where(eq(photosshops.shopId, shopId));
    const current = rows[0]?.value;
    return current === null || current === undefined ? 0 : current + 1;
  }

  async update(id: string, data: UpdateOf<ShopPhotoEntity>): Promise<ShopPhotoEntity | null> {
    return this.db.transaction(async (tx) => {
      if (data.isPrimary) {
        const target = firstOrNull(await tx.select({ shopId: photosshops.shopId }).from(photosshops).where(eq(photosshops.id, id)));
        if (!target) return null;
        await tx.update(photosshops)
          .set({ isPrimary: false })
          .where(and(eq(photosshops.shopId, target.shopId), ne(photosshops.id, id)));
      }
      const rows = await tx.update(photosshops)
        .set(data)
        .where(eq(photosshops.id, id))
        .returning();
      return firstOrNull(rows);
    });
  }

  async setPrimary(shopId: string, photoId: string): Promise<ShopPhotoEntity | null> {
    return this.db.transaction(async (tx) => {
      const rows = await tx.update(photosshops)
        .set({ isPrimary: true })
        .where(and(eq(photosshops.id, photoId), eq(photosshops.shopId, shopId)))
        .returning();
      const photo = firstOrNull(rows);
      if (!photo) return null;

      await tx.update(photosshops)
        .set({ isPrimary: false })
        .where(and(eq(photosshops.shopId, shopId), ne(photosshops.id, photoId)));
      return photo;
    });
  }

  async reorder(shopId: string, photoIds: string[]): Promise<ShopPhotoEntity[]> {
    await this.db.transaction(async (tx) => {
      for (const [position, id] of photoIds.entries()) {
        await tx.update(photosshops)
          .set({ position })
          .where(and(eq(photosshops.id, id), eq(photosshops.shopId, shopId)));
      }
    });
    return this.findByShopId(shopId);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.delete(photosshops).where(eq(photosshops.id, id)).returning({ id: photosshops.id });
    return result.length > 0;
  }
}
