import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import {
  CreateServiceRequest,
  PaginatedServicesResponse,
  ServiceIdParam,
  ServiceListQuery,
  ServiceResponse,
  UpdateServiceRequest,
  type CreateServiceInput,
  type ServiceIdParamInput,
  type ServiceListQueryInput,
  type UpdateServiceInput,
} from '../contracts/v1/service/index.js';
import { ShopRouteParam, type ShopRouteParamInput } from '../contracts/v1/shop/index.js';
import { ServiceService } from '../services/service.service.js';
import { authGuard, requireRole } from '../middleware/auth.js';

/** Services ("prestations") of a shop. */
export async function serviceController(app: FastifyInstance) {
  const service = new ServiceService(app.serviceRepo, app.shopRepo);
  const ownerOnly = [authGuard, requireRole('PROPRIETAIRE')];

  app.get('/services', {
    config: { zodSchema: { querystring: ServiceListQuery, response: PaginatedServicesResponse } },
  }, async (req, reply) => {
    return reply.send(await service.list(req.query as ServiceListQueryInput));
  });

  app.get('/services/:id', {
    config: { zodSchema: { params: ServiceIdParam, response: ServiceResponse }, apiDocs: { errors: [404] } },
  }, async (req, reply) => {
    const { id } = req.params as ServiceIdParamInput;
    return reply.send(await service.get(id));
  });

  /** Public: active services only. */
  app.get('/shops/:shopId/services', {
    config: { zodSchema: { params: ShopRouteParam, response: z.array(ServiceResponse) }, apiDocs: { errors: [404] } },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.send(await service.listByShop(shopId));
  });

  // ── Owner ──

  /** Owner view: inactive services included. */
  app.get('/me/shops/:shopId/services', {
    onRequest: ownerOnly,
    config: { zodSchema: { params: ShopRouteParam, response: z.array(ServiceResponse) }, apiDocs: { errors: [401, 403, 404] } },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.send(await service.listByShop(shopId, req.userId));
  });

  app.post('/shops/:shopId/services', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ShopRouteParam, body: CreateServiceRequest, response: ServiceResponse },
      apiDocs: { successStatus: 201, errors: [400, 401, 403, 404] },
    },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.code(201).send(await service.create(req.userId, shopId, req.body as CreateServiceInput));
  });

  app.patch('/services/:id', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ServiceIdParam, body: UpdateServiceRequest, response: ServiceResponse },
      apiDocs: { errors: [400, 401, 403, 404] },
    },
  }, async (req, reply) => {
    const { id } = req.params as ServiceIdParamInput;
    return reply.send(await service.update(req.userId, id, req.body as UpdateServiceInput));
  });

  app.delete('/services/:id', {
    onRequest: ownerOnly,
    config: { zodSchema: { params: ServiceIdParam }, apiDocs: { successStatus: 204, errors: [401, 403, 404, 409] } },
  }, async (req, reply) => {
    const { id } = req.params as ServiceIdParamInput;
    await service.delete(req.userId, id);
    return reply.code(204).send();
  });
}
