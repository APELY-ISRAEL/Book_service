import type { IServicePhotoRepo, IServiceRepo, IShopRepo, ServicePhotoEntity } from '../repositories/interfaces.js';
import type { CreateServicePhotoInput, ReorderServicePhotosInput, ServicePhotoUploadUrlInput, UpdateServicePhotoInput } from '../contracts/v1/service-photo/index.js';
import { AppError } from '../lib/errors.js';
import { buildObjectKey, createDownloadUrl, createUploadUrl, deleteObject, UPLOAD_URL_TTL_SECONDS } from '../storage/index.js';
import { assertImageUpload, assertUploadedImage } from './upload.helpers.js';
import { requireOwnedService, requireService } from './ownership.js';

export class ServicePhotoError extends AppError {}

const MAX_PHOTOS_PER_SERVICE = 10;

export type ServicePhotoView = Omit<ServicePhotoEntity, 'objectKey'> & { url: string };

const toView = ({ objectKey, ...photo }: ServicePhotoEntity): ServicePhotoView => ({
  ...photo,
  url: createDownloadUrl(objectKey),
});

export class ServicePhotoService {
  constructor(
    private repo: IServicePhotoRepo,
    private serviceRepo: IServiceRepo,
    private shopRepo: IShopRepo,
  ) {}

  private prefix(serviceId: string) {
    return `services/${serviceId}`;
  }

  private requireOwned(serviceId: string, ownerId: string) {
    return requireOwnedService(this.serviceRepo, this.shopRepo, serviceId, ownerId);
  }

  async list(serviceId: string): Promise<ServicePhotoView[]> {
    await requireService(this.serviceRepo, serviceId);
    return (await this.repo.findByServiceId(serviceId)).map(toView);
  }

  async createUploadUrl(ownerId: string, serviceId: string, input: ServicePhotoUploadUrlInput) {
    await this.requireOwned(serviceId, ownerId);
    await this.assertRoomLeft(serviceId);
    assertImageUpload(input.contentType, input.sizeBytes);

    const objectKey = buildObjectKey(this.prefix(serviceId), input.contentType);
    return { objectKey, uploadUrl: createUploadUrl(objectKey), expiresIn: UPLOAD_URL_TTL_SECONDS };
  }

  async create(ownerId: string, serviceId: string, input: CreateServicePhotoInput): Promise<ServicePhotoView> {
    await this.requireOwned(serviceId, ownerId);
    await this.assertRoomLeft(serviceId);
    await assertUploadedImage(input.objectKey, this.prefix(serviceId));

    const photo = await this.repo.create({
      serviceId,
      objectKey: input.objectKey,
      caption: input.caption ?? null,
      position: input.position ?? await this.repo.nextPosition(serviceId),
    });
    return toView(photo);
  }

  async update(ownerId: string, serviceId: string, photoId: string, input: UpdateServicePhotoInput): Promise<ServicePhotoView> {
    await this.requireOwned(serviceId, ownerId);
    await this.requirePhoto(serviceId, photoId);
    const updated = await this.repo.update(photoId, input);
    if (!updated) throw new ServicePhotoError('Photo not found', 404);
    return toView(updated);
  }

  async reorder(ownerId: string, serviceId: string, input: ReorderServicePhotosInput): Promise<ServicePhotoView[]> {
    await this.requireOwned(serviceId, ownerId);

    const current = await this.repo.findByServiceId(serviceId);
    const currentIds = new Set(current.map((photo) => photo.id));
    const requested = new Set(input.photoIds);
    if (requested.size !== input.photoIds.length || requested.size !== currentIds.size || input.photoIds.some((id) => !currentIds.has(id))) {
      throw new ServicePhotoError("photoIds must list each of the service's photos exactly once", 400);
    }
    return (await this.repo.reorder(serviceId, input.photoIds)).map(toView);
  }

  async delete(ownerId: string, serviceId: string, photoId: string): Promise<void> {
    await this.requireOwned(serviceId, ownerId);
    const photo = await this.requirePhoto(serviceId, photoId);
    await this.repo.delete(photoId);
    await deleteObject(photo.objectKey);
  }

  private async requirePhoto(serviceId: string, photoId: string): Promise<ServicePhotoEntity> {
    const photo = await this.repo.findById(photoId);
    if (!photo || photo.serviceId !== serviceId) throw new ServicePhotoError('Photo not found', 404);
    return photo;
  }

  private async assertRoomLeft(serviceId: string): Promise<void> {
    if ((await this.repo.countByServiceId(serviceId)) >= MAX_PHOTOS_PER_SERVICE) {
      throw new ServicePhotoError(`A service can have at most ${MAX_PHOTOS_PER_SERVICE} photos`, 400);
    }
  }
}
