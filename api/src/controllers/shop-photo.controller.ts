import type { FastifyInstance } from 'fastify';
import {
  CreateShopPhotoRequest,
  ReorderShopPhotosRequest,
  ShopPhotoListResponse,
  ShopPhotoParams,
  ShopPhotoResponse,
  ShopPhotoUploadUrlRequest,
  ShopPhotoUploadUrlResponse,
  UpdateShopPhotoRequest,
  type CreateShopPhotoInput,
  type ReorderShopPhotosInput,
  type ShopPhotoParamsInput,
  type ShopPhotoUploadUrlInput,
  type UpdateShopPhotoInput,
} from '../contracts/v1/shop-photo/index.js';
import { ShopRouteParam, type ShopRouteParamInput } from '../contracts/v1/shop/index.js';
import { ShopPhotoService } from '../services/shop-photo.service.js';
import { authGuard, requireRole } from '../middleware/auth.js';
import { storageGuard } from './shared.js';

/**
 * Shop gallery. Upload flow: POST .../upload-url → client PUTs the file to the
 * signed URL → POST .../photos with the returned objectKey.
 */
export async function shopPhotoController(app: FastifyInstance) {
  const service = new ShopPhotoService(app.shopPhotoRepo, app.shopRepo);
  const ownerOnly = [storageGuard, authGuard, requireRole('PROPRIETAIRE')];

  app.get('/shops/:shopId/photos', {
    onRequest: [storageGuard],
    config: { zodSchema: { params: ShopRouteParam, response: ShopPhotoListResponse }, apiDocs: { errors: [404, 503] } },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.send(await service.list(shopId));
  });

  app.post('/shops/:shopId/photos/upload-url', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ShopRouteParam, body: ShopPhotoUploadUrlRequest, response: ShopPhotoUploadUrlResponse },
      apiDocs: { successStatus: 201, errors: [400, 401, 403, 404, 503] },
    },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.code(201).send(await service.createUploadUrl(req.userId, shopId, req.body as ShopPhotoUploadUrlInput));
  });

  app.post('/shops/:shopId/photos', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ShopRouteParam, body: CreateShopPhotoRequest, response: ShopPhotoResponse },
      apiDocs: { successStatus: 201, errors: [400, 401, 403, 404, 503] },
    },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.code(201).send(await service.create(req.userId, shopId, req.body as CreateShopPhotoInput));
  });

  app.put('/shops/:shopId/photos/order', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ShopRouteParam, body: ReorderShopPhotosRequest, response: ShopPhotoListResponse },
      apiDocs: { errors: [400, 401, 403, 404, 503] },
    },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.send(await service.reorder(req.userId, shopId, req.body as ReorderShopPhotosInput));
  });

  app.patch('/shops/:shopId/photos/:photoId', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ShopPhotoParams, body: UpdateShopPhotoRequest, response: ShopPhotoResponse },
      apiDocs: { errors: [400, 401, 403, 404, 503] },
    },
  }, async (req, reply) => {
    const { shopId, photoId } = req.params as ShopPhotoParamsInput;
    return reply.send(await service.update(req.userId, shopId, photoId, req.body as UpdateShopPhotoInput));
  });

  app.delete('/shops/:shopId/photos/:photoId', {
    onRequest: ownerOnly,
    config: { zodSchema: { params: ShopPhotoParams }, apiDocs: { successStatus: 204, errors: [401, 403, 404, 503] } },
  }, async (req, reply) => {
    const { shopId, photoId } = req.params as ShopPhotoParamsInput;
    await service.delete(req.userId, shopId, photoId);
    return reply.code(204).send();
  });
}
