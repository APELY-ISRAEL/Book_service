import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import {
  CreateShopRequest,
  PaginatedShopsResponse,
  ShopIdParam,
  ShopListQuery,
  ShopResponse,
  UpdateShopRequest,
  type CreateShopInput,
  type ShopIdParamInput,
  type ShopListQueryInput,
  type UpdateShopInput,
} from '../contracts/v1/shop/index.js';
import { ShopService } from '../services/shop.service.js';
import { authGuard, requireRole } from '../middleware/auth.js';

/** Shops — public browsing, managed by their PROPRIETAIRE. */
export async function shopController(app: FastifyInstance) {
  const service = new ShopService(app.shopRepo, app.categorieRepo, app.shopPhotoRepo);
  const ownerOnly = [authGuard, requireRole('PROPRIETAIRE')];

  app.get('/shops', {
    config: { zodSchema: { querystring: ShopListQuery, response: PaginatedShopsResponse } },
  }, async (req, reply) => {
    return reply.send(await service.list(req.query as ShopListQueryInput));
  });

  app.get('/shops/:id', {
    config: { zodSchema: { params: ShopIdParam, response: ShopResponse }, apiDocs: { errors: [404] } },
  }, async (req, reply) => {
    const { id } = req.params as ShopIdParamInput;
    return reply.send(await service.get(id));
  });

  // ── Owner ──

  app.get('/me/shops', {
    onRequest: ownerOnly,
    config: { zodSchema: { response: z.array(ShopResponse) }, apiDocs: { errors: [401, 403] } },
  }, async (req, reply) => {
    return reply.send(await service.listMine(req.userId));
  });

  app.post('/shops', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { body: CreateShopRequest, response: ShopResponse },
      apiDocs: { successStatus: 201, errors: [400, 401, 403] },
    },
  }, async (req, reply) => {
    return reply.code(201).send(await service.create(req.userId, req.body as CreateShopInput));
  });

  app.patch('/shops/:id', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ShopIdParam, body: UpdateShopRequest, response: ShopResponse },
      apiDocs: { errors: [400, 401, 403, 404] },
    },
  }, async (req, reply) => {
    const { id } = req.params as ShopIdParamInput;
    return reply.send(await service.update(req.userId, id, req.body as UpdateShopInput));
  });

  app.delete('/shops/:id', {
    onRequest: ownerOnly,
    config: { zodSchema: { params: ShopIdParam }, apiDocs: { successStatus: 204, errors: [401, 403, 404, 409] } },
  }, async (req, reply) => {
    const { id } = req.params as ShopIdParamInput;
    await service.delete(req.userId, id);
    return reply.code(204).send();
  });
}
