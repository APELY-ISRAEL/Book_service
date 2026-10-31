import type { FastifyInstance } from 'fastify';
import {
  CreateShopClosureRequest,
  ShopClosureIdParam,
  ShopClosureListQuery,
  ShopClosureListResponse,
  ShopClosureResponse,
  UpdateShopClosureRequest,
  type CreateShopClosureInput,
  type ShopClosureIdParamInput,
  type ShopClosureListQueryInput,
  type UpdateShopClosureInput,
} from '../contracts/v1/shop-closure/index.js';
import { ShopRouteParam, type ShopRouteParamInput } from '../contracts/v1/shop/index.js';
import { ShopClosureService } from '../services/shop-closure.service.js';
import { authGuard, requireRole } from '../middleware/auth.js';

/** Closed periods of a shop (holidays…) — public so the apps can grey out those days. */
export async function shopClosureController(app: FastifyInstance) {
  const service = new ShopClosureService(app.shopClosureRepo, app.shopRepo);
  const ownerOnly = [authGuard, requireRole('PROPRIETAIRE')];

  app.get('/shops/:shopId/closures', {
    config: {
      zodSchema: { params: ShopRouteParam, querystring: ShopClosureListQuery, response: ShopClosureListResponse },
      apiDocs: { errors: [404] },
    },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.send(await service.list(shopId, req.query as ShopClosureListQueryInput));
  });

  // ── Owner ──

  app.post('/shops/:shopId/closures', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ShopRouteParam, body: CreateShopClosureRequest, response: ShopClosureResponse },
      apiDocs: { successStatus: 201, errors: [400, 401, 403, 404] },
    },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.code(201).send(await service.create(req.userId, shopId, req.body as CreateShopClosureInput));
  });

  app.patch('/closures/:id', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ShopClosureIdParam, body: UpdateShopClosureRequest, response: ShopClosureResponse },
      apiDocs: { errors: [400, 401, 403, 404] },
    },
  }, async (req, reply) => {
    const { id } = req.params as ShopClosureIdParamInput;
    return reply.send(await service.update(req.userId, id, req.body as UpdateShopClosureInput));
  });

  app.delete('/closures/:id', {
    onRequest: ownerOnly,
    config: { zodSchema: { params: ShopClosureIdParam }, apiDocs: { successStatus: 204, errors: [401, 403, 404] } },
  }, async (req, reply) => {
    const { id } = req.params as ShopClosureIdParamInput;
    await service.delete(req.userId, id);
    return reply.code(204).send();
  });
}
