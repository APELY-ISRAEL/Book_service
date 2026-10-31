import type { IShopClosureRepo, IShopRepo, ShopClosureEntity } from '../repositories/interfaces.js';
import type { CreateShopClosureInput, ShopClosureListQueryInput, UpdateShopClosureInput } from '../contracts/v1/shop-closure/index.js';
import { AppError } from '../lib/errors.js';
import { requireOwnedShop, requireShop } from './ownership.js';

export class ShopClosureError extends AppError {}

/** Closed periods of a shop: no booking slot is offered on those days. */
export class ShopClosureService {
  constructor(private repo: IShopClosureRepo, private shopRepo: IShopRepo) {}

  async list(shopId: string, query: ShopClosureListQueryInput): Promise<ShopClosureEntity[]> {
    await requireShop(this.shopRepo, shopId);
    return this.repo.findByShopId(shopId, query);
  }

  async create(ownerId: string, shopId: string, input: CreateShopClosureInput): Promise<ShopClosureEntity> {
    await requireOwnedShop(this.shopRepo, shopId, ownerId);
    return this.repo.create({
      shopId,
      fromDate: input.fromDate,
      toDate: input.toDate,
      reason: input.reason ?? null,
    });
  }

  async update(ownerId: string, id: string, input: UpdateShopClosureInput): Promise<ShopClosureEntity> {
    const current = await this.requireOwned(ownerId, id);
    // PATCH may send a single bound: check the merged range.
    const fromDate = input.fromDate ?? current.fromDate;
    const toDate = input.toDate ?? current.toDate;
    if (toDate < fromDate) throw new ShopClosureError('toDate must be on or after fromDate', 400);

    const updated = await this.repo.update(id, { ...input, fromDate, toDate });
    if (!updated) throw new ShopClosureError('Closure not found', 404);
    return updated;
  }

  async delete(ownerId: string, id: string): Promise<void> {
    await this.requireOwned(ownerId, id);
    await this.repo.delete(id);
  }

  private async requireOwned(ownerId: string, id: string): Promise<ShopClosureEntity> {
    const closure = await this.repo.findById(id);
    if (!closure) throw new ShopClosureError('Closure not found', 404);
    await requireOwnedShop(this.shopRepo, closure.shopId, ownerId);
    return closure;
  }
}
