import type { IShopClientNoteRepo, IShopRepo, ShopClientNoteEntity } from '../repositories/interfaces.js';
import type { UpsertShopClientNoteInput } from '../contracts/v1/shop-client-note/index.js';
import { AppError } from '../lib/errors.js';
import { requireOwnedShop } from './ownership.js';

export class ShopClientNoteError extends AppError {}

/** Private note of a shop about a client — never shown to the client. */
export class ShopClientNoteService {
  constructor(private repo: IShopClientNoteRepo, private shopRepo: IShopRepo) {}

  async get(ownerId: string, shopId: string, userId: string): Promise<ShopClientNoteEntity> {
    await requireOwnedShop(this.shopRepo, shopId, ownerId);
    const note = await this.repo.find(shopId, userId);
    if (!note) throw new ShopClientNoteError('No note for this client', 404);
    return note;
  }

  async upsert(ownerId: string, shopId: string, userId: string, input: UpsertShopClientNoteInput): Promise<ShopClientNoteEntity> {
    await requireOwnedShop(this.shopRepo, shopId, ownerId);
    return this.repo.upsert(shopId, userId, input.note);
  }

  async delete(ownerId: string, shopId: string, userId: string): Promise<void> {
    await requireOwnedShop(this.shopRepo, shopId, ownerId);
    if (!(await this.repo.delete(shopId, userId))) throw new ShopClientNoteError('No note for this client', 404);
  }
}
