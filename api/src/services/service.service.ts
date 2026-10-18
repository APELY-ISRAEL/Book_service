import type { IServiceRepo, IShopRepo, PaginatedResult, ServiceEntity } from '../repositories/interfaces.js';
import type { CreateServiceInput, ServiceListQueryInput, UpdateServiceInput } from '../contracts/v1/service/index.js';
import { AppError, isForeignKeyViolation } from '../lib/errors.js';
import { requireOwnedService, requireOwnedShop, requireService, requireShop } from './ownership.js';

export class ServiceError extends AppError {}

/** Services ("prestations") offered by a shop. */
export class ServiceService {
  constructor(private repo: IServiceRepo, private shopRepo: IShopRepo) {}

  async list(query: ServiceListQueryInput): Promise<PaginatedResult<ServiceEntity>> {
    return this.repo.findAll(query);
  }

  /** Public listing shows active services only; the owner sees all of them. */
  async listByShop(shopId: string, viewerId?: string): Promise<ServiceEntity[]> {
    const shop = await requireShop(this.shopRepo, shopId);
    return this.repo.findByShopId(shopId, shop.ownerId !== viewerId);
  }

  async get(id: string): Promise<ServiceEntity> {
    return requireService(this.repo, id);
  }

  async create(ownerId: string, shopId: string, input: CreateServiceInput): Promise<ServiceEntity> {
    await requireOwnedShop(this.shopRepo, shopId, ownerId);
    return this.repo.create({
      shopId,
      name: input.name,
      description: input.description ?? null,
      price: input.price,
      durationMinutes: input.durationMinutes,
      isActive: input.isActive,
    });
  }

  async update(ownerId: string, id: string, input: UpdateServiceInput): Promise<ServiceEntity> {
    await requireOwnedService(this.repo, this.shopRepo, id, ownerId);
    const updated = await this.repo.update(id, input);
    if (!updated) throw new ServiceError('Service not found', 404);
    return updated;
  }

  async delete(ownerId: string, id: string): Promise<void> {
    await requireOwnedService(this.repo, this.shopRepo, id, ownerId);
    try {
      await this.repo.delete(id);
    } catch (err) {
      // bookings.service_id is ON DELETE RESTRICT: keep history, deactivate instead.
      if (isForeignKeyViolation(err)) {
        throw new ServiceError('Service has bookings — set isActive to false instead of deleting it', 409);
      }
      throw err;
    }
  }
}
