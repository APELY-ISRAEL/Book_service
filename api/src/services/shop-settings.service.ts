import type { IShopRepo, IShopSettingsRepo, ShopSettingsEntity } from '../repositories/interfaces.js';
import type { UpdateShopSettingsInput } from '../contracts/v1/shop-settings/index.js';
import { AppError } from '../lib/errors.js';
import { requireOwnedShop } from './ownership.js';

export class ShopSettingsError extends AppError {}

/** Settings page of a shop. The row is created with the DB defaults on first access. */
export class ShopSettingsService {
  constructor(private repo: IShopSettingsRepo, private shopRepo: IShopRepo) {}

  async get(ownerId: string, shopId: string): Promise<ShopSettingsEntity> {
    await requireOwnedShop(this.shopRepo, shopId, ownerId);
    return this.repo.findOrCreate(shopId);
  }

  async update(ownerId: string, shopId: string, input: UpdateShopSettingsInput): Promise<ShopSettingsEntity> {
    await this.get(ownerId, shopId);
    const updated = await this.repo.update(shopId, input);
    if (!updated) throw new ShopSettingsError('Shop not found', 404);
    return updated;
  }
}
