import type { FavorisEntity, IFavorisRepo, IShopRepo, ShopEntity } from '../repositories/interfaces.js';
import { AppError } from '../lib/errors.js';
import { requireShop } from './ownership.js';

export class FavorisError extends AppError {}

export type FavoriView = FavorisEntity & { shop?: ShopEntity };

export class FavorisService {
  constructor(private repo: IFavorisRepo, private shopRepo: IShopRepo) {}

  /** The user's favorites, each with its shop. */
  async list(userId: string): Promise<FavoriView[]> {
    const favoris = await this.repo.findByUserId(userId);
    const shops = await Promise.all(favoris.map((favori) => this.shopRepo.findById(favori.shopId)));
    return favoris.map((favori, index) => {
      const shop = shops[index];
      return shop ? { ...favori, shop } : favori;
    });
  }

  async add(userId: string, shopId: string): Promise<FavoriView> {
    const shop = await requireShop(this.shopRepo, shopId);
    const favori = await this.repo.add(userId, shopId);
    return { ...favori, shop };
  }

  async remove(userId: string, shopId: string): Promise<void> {
    const removed = await this.repo.remove(userId, shopId);
    if (!removed) throw new FavorisError('This shop is not in your favorites', 404);
  }
}
