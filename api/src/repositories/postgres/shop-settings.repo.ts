import { eq } from 'drizzle-orm';
import type { IShopSettingsRepo, ShopSettingsEntity, UpdateOf } from '../interfaces.js';
import type { Database } from '../../db/index.js';
import { shopSettings } from '../../db/schema.js';
import { firstOrNull, firstOrThrow } from './utils.js';

export class PgShopSettingsRepo implements IShopSettingsRepo {
  constructor(private db: Database) {}

  async findByShopId(shopId: string): Promise<ShopSettingsEntity | null> {
    const rows = await this.db.select().from(shopSettings).where(eq(shopSettings.shopId, shopId));
    return firstOrNull(rows);
  }

  async findOrCreate(shopId: string): Promise<ShopSettingsEntity> {
    // Concurrent first reads may both insert: the loser's insert is a no-op.
    // Réservations à confirmer par le propriétaire tant qu'il n'a pas activé la confirmation automatique.
    await this.db.insert(shopSettings).values({ shopId, autoConfirm: false }).onConflictDoNothing();
    const rows = await this.db.select().from(shopSettings).where(eq(shopSettings.shopId, shopId));
    return firstOrThrow(rows, 'shop_settings');
  }

  async update(shopId: string, data: Omit<UpdateOf<ShopSettingsEntity>, 'shopId'>): Promise<ShopSettingsEntity | null> {
    const rows = await this.db.update(shopSettings)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(shopSettings.shopId, shopId))
      .returning();
    return firstOrNull(rows);
  }
}
