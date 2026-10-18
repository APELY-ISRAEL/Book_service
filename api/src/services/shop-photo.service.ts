import type { IShopPhotoRepo, IShopRepo, ShopPhotoEntity } from '../repositories/interfaces.js';
import type { CreateShopPhotoInput, ReorderShopPhotosInput, ShopPhotoUploadUrlInput, UpdateShopPhotoInput } from '../contracts/v1/shop-photo/index.js';
import { AppError } from '../lib/errors.js';
import { buildObjectKey, createDownloadUrl, createUploadUrl, deleteObject, UPLOAD_URL_TTL_SECONDS } from '../storage/index.js';
import { assertImageUpload, assertUploadedImage } from './upload.helpers.js';
import { requireOwnedShop, requireShop } from './ownership.js';

export class ShopPhotoError extends AppError {}

const MAX_PHOTOS_PER_SHOP = 20;

/** Photo as sent over the wire: `objectKey` replaced by a signed `url`. */
export type ShopPhotoView = Omit<ShopPhotoEntity, 'objectKey'> & { url: string };

const toView = ({ objectKey, ...photo }: ShopPhotoEntity): ShopPhotoView => ({
  ...photo,
  url: createDownloadUrl(objectKey),
});

export class ShopPhotoService {
  constructor(private repo: IShopPhotoRepo, private shopRepo: IShopRepo) {}

  private prefix(shopId: string) {
    return `shops/${shopId}`;
  }

  async list(shopId: string): Promise<ShopPhotoView[]> {
    await requireShop(this.shopRepo, shopId);
    return (await this.repo.findByShopId(shopId)).map(toView);
  }

  async createUploadUrl(ownerId: string, shopId: string, input: ShopPhotoUploadUrlInput) {
    await requireOwnedShop(this.shopRepo, shopId, ownerId);
    await this.assertRoomLeft(shopId);
    assertImageUpload(input.contentType, input.sizeBytes);

    const objectKey = buildObjectKey(this.prefix(shopId), input.contentType);
    return { objectKey, uploadUrl: createUploadUrl(objectKey), expiresIn: UPLOAD_URL_TTL_SECONDS };
  }

  async create(ownerId: string, shopId: string, input: CreateShopPhotoInput): Promise<ShopPhotoView> {
    await requireOwnedShop(this.shopRepo, shopId, ownerId);
    await this.assertRoomLeft(shopId);
    await assertUploadedImage(input.objectKey, this.prefix(shopId));

    // The first photo becomes the primary one.
    const isFirst = (await this.repo.countByShopId(shopId)) === 0;
    const photo = await this.repo.create({
      shopId,
      objectKey: input.objectKey,
      caption: input.caption ?? null,
      position: input.position ?? await this.repo.nextPosition(shopId),
      isPrimary: input.isPrimary || isFirst,
    });
    return toView(photo);
  }

  async update(ownerId: string, shopId: string, photoId: string, input: UpdateShopPhotoInput): Promise<ShopPhotoView> {
    await requireOwnedShop(this.shopRepo, shopId, ownerId);
    await this.requirePhoto(shopId, photoId);

    if (input.isPrimary === false) {
      throw new ShopPhotoError('Set another photo as primary instead of unsetting this one', 400);
    }
    const updated = await this.repo.update(photoId, input);
    if (!updated) throw new ShopPhotoError('Photo not found', 404);
    return toView(updated);
  }

  async reorder(ownerId: string, shopId: string, input: ReorderShopPhotosInput): Promise<ShopPhotoView[]> {
    await requireOwnedShop(this.shopRepo, shopId, ownerId);

    const current = await this.repo.findByShopId(shopId);
    const currentIds = new Set(current.map((photo) => photo.id));
    const requested = new Set(input.photoIds);
    if (requested.size !== input.photoIds.length || requested.size !== currentIds.size || input.photoIds.some((id) => !currentIds.has(id))) {
      throw new ShopPhotoError("photoIds must list each of the shop's photos exactly once", 400);
    }
    return (await this.repo.reorder(shopId, input.photoIds)).map(toView);
  }

  async delete(ownerId: string, shopId: string, photoId: string): Promise<void> {
    await requireOwnedShop(this.shopRepo, shopId, ownerId);
    const photo = await this.requirePhoto(shopId, photoId);

    await this.repo.delete(photoId);
    await deleteObject(photo.objectKey);

    // Keep a primary photo while the gallery isn't empty.
    if (photo.isPrimary) {
      const [next] = await this.repo.findByShopId(shopId);
      if (next) await this.repo.setPrimary(shopId, next.id);
    }
  }

  private async requirePhoto(shopId: string, photoId: string): Promise<ShopPhotoEntity> {
    const photo = await this.repo.findById(photoId);
    if (!photo || photo.shopId !== shopId) throw new ShopPhotoError('Photo not found', 404);
    return photo;
  }

  private async assertRoomLeft(shopId: string): Promise<void> {
    if ((await this.repo.countByShopId(shopId)) >= MAX_PHOTOS_PER_SHOP) {
      throw new ShopPhotoError(`A shop can have at most ${MAX_PHOTOS_PER_SHOP} photos`, 400);
    }
  }
}
