import type { ICategorieRepo, IShopPhotoRepo, IShopRepo, PaginatedResult, ShopEntity } from '../repositories/interfaces.js';
import type { CreateShopInput, ShopListQueryInput, UpdateShopInput } from '../contracts/v1/shop/index.js';
import { AppError, isForeignKeyViolation } from '../lib/errors.js';
import { deleteObject, resolveObjectUrl } from '../storage/index.js';
import { requireOwnedShop, requireShop } from './ownership.js';

export class ShopError extends AppError {}

export type ShopView = ShopEntity & { primaryPhotoUrl?: string | null };

export class ShopService {
  constructor(
    private repo: IShopRepo,
    private categorieRepo: ICategorieRepo,
    private photoRepo: IShopPhotoRepo,
  ) {}

  async list(query: ShopListQueryInput): Promise<PaginatedResult<ShopEntity>> {
    return this.repo.findAll(query);
  }

  async listMine(ownerId: string): Promise<ShopEntity[]> {
    return this.repo.findByOwnerId(ownerId);
  }

  /** Shop detail, with its primary photo URL. */
  async get(id: string): Promise<ShopView> {
    const shop = await requireShop(this.repo, id);
    const primary = await this.photoRepo.findPrimaryByShopId(id);
    return { ...shop, primaryPhotoUrl: resolveObjectUrl(primary?.objectKey) };
  }

  async create(ownerId: string, input: CreateShopInput): Promise<ShopEntity> {
    await this.assertCategory(input.categoryId);
    return this.repo.create({
      ownerId,
      categoryId: input.categoryId,
      name: input.name,
      description: input.description ?? null,
      address: input.address,
      postalCode: input.postalCode,
      ville: input.ville,
      pays: input.pays,
      latitude: input.latitude ?? null,
      longitude: input.longitude ?? null,
      phone: input.phone ?? null,
    });
  }

  async update(ownerId: string, id: string, input: UpdateShopInput): Promise<ShopEntity> {
    await requireOwnedShop(this.repo, id, ownerId);
    if (input.categoryId) await this.assertCategory(input.categoryId);

    const updated = await this.repo.update(id, input);
    if (!updated) throw new ShopError('Shop not found', 404);
    return updated;
  }

  async delete(ownerId: string, id: string): Promise<void> {
    await requireOwnedShop(this.repo, id, ownerId);
    const photos = await this.photoRepo.findByShopId(id);

    try {
      await this.repo.delete(id);
    } catch (err) {
      // bookings.service_id is ON DELETE RESTRICT (services cascade from the shop).
      if (isForeignKeyViolation(err)) {
        throw new ShopError('Shop has bookings — deactivate its services instead of deleting it', 409);
      }
      throw err;
    }
    // Photo rows cascade with the shop; remove the files too.
    await Promise.all(photos.map((photo) => deleteObject(photo.objectKey)));
  }

  private async assertCategory(categoryId: string): Promise<void> {
    if (!(await this.categorieRepo.findById(categoryId))) {
      throw new ShopError('Category not found', 400);
    }
  }
}
