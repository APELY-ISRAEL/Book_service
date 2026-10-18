import type { IServiceRepo, IShopRepo, ServiceEntity, ShopEntity } from '../repositories/interfaces.js';
import { AppError } from '../lib/errors.js';

// ── Ownership checks shared by the shop-scoped services ──

export async function requireShop(shopRepo: IShopRepo, shopId: string): Promise<ShopEntity> {
  const shop = await shopRepo.findById(shopId);
  if (!shop) throw new AppError('Shop not found', 404);
  return shop;
}

/** The shop, if `userId` owns it (404 if missing, 403 otherwise). */
export async function requireOwnedShop(shopRepo: IShopRepo, shopId: string, userId: string): Promise<ShopEntity> {
  const shop = await requireShop(shopRepo, shopId);
  if (shop.ownerId !== userId) throw new AppError('You do not own this shop', 403);
  return shop;
}

export async function requireService(serviceRepo: IServiceRepo, serviceId: string): Promise<ServiceEntity> {
  const service = await serviceRepo.findById(serviceId);
  if (!service) throw new AppError('Service not found', 404);
  return service;
}

/** The service and its shop, if `userId` owns the shop. */
export async function requireOwnedService(
  serviceRepo: IServiceRepo,
  shopRepo: IShopRepo,
  serviceId: string,
  userId: string,
): Promise<{ service: ServiceEntity; shop: ShopEntity }> {
  const service = await requireService(serviceRepo, serviceId);
  const shop = await requireOwnedShop(shopRepo, service.shopId, userId);
  return { service, shop };
}
