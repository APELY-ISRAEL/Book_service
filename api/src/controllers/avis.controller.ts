import type { FastifyInstance } from 'fastify';
import {
  AvisIdParam,
  AvisListQuery,
  AvisResponse,
  CreateAvisRequest,
  OwnerAvisListQuery,
  PaginatedAvisResponse,
  PaginatedOwnerAvisResponse,
  ReplyAvisRequest,
  RatingSummaryResponse,
  ReportAvisRequest,
  UpdateAvisRequest,
  type AvisIdParamInput,
  type AvisListQueryInput,
  type CreateAvisInput,
  type OwnerAvisListQueryInput,
  type ReplyAvisInput,
  type ReportAvisInput,
  type UpdateAvisInput,
} from '../contracts/v1/avis/index.js';
import { ShopRouteParam, type ShopRouteParamInput } from '../contracts/v1/shop/index.js';
import { ServiceRouteParam, type ServiceRouteParamInput } from '../contracts/v1/service/index.js';
import { AvisService } from '../services/avis.service.js';
import { authGuard, requireRole } from '../middleware/auth.js';
import { NotificationService } from '../services/notification.service.js';

/** Reviews and ratings. */
export async function avisController(app: FastifyInstance) {
  const service = new AvisService(app.avisRepo, app.bookingRepo, app.shopRepo, new NotificationService(app.notificationRepo, {
    users: app.userRepo,
    preferences: app.notificationPreferenceRepo,
  }));
  const ownerOnly = [authGuard, requireRole('PROPRIETAIRE')];

  app.get('/avis', {
    config: { zodSchema: { querystring: AvisListQuery, response: PaginatedAvisResponse } },
  }, async (req, reply) => {
    return reply.send(await service.list(req.query as AvisListQueryInput));
  });

  app.get('/avis/:id', {
    config: { zodSchema: { params: AvisIdParam, response: AvisResponse }, apiDocs: { errors: [404] } },
  }, async (req, reply) => {
    const { id } = req.params as AvisIdParamInput;
    return reply.send(await service.get(id));
  });

  app.get('/shops/:shopId/rating', {
    config: { zodSchema: { params: ShopRouteParam, response: RatingSummaryResponse } },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.send(await service.summaryForShop(shopId));
  });

  app.get('/services/:serviceId/rating', {
    config: { zodSchema: { params: ServiceRouteParam, response: RatingSummaryResponse } },
  }, async (req, reply) => {
    const { serviceId } = req.params as ServiceRouteParamInput;
    return reply.send(await service.summaryForService(serviceId));
  });

  // ── Author ──

  app.post('/avis', {
    onRequest: [authGuard],
    config: {
      zodSchema: { body: CreateAvisRequest, response: AvisResponse },
      apiDocs: { successStatus: 201, errors: [400, 401, 404, 409] },
    },
  }, async (req, reply) => {
    return reply.code(201).send(await service.create(req.userId, req.body as CreateAvisInput));
  });

  app.patch('/avis/:id', {
    onRequest: [authGuard],
    config: {
      zodSchema: { params: AvisIdParam, body: UpdateAvisRequest, response: AvisResponse },
      apiDocs: { errors: [400, 401, 403, 404] },
    },
  }, async (req, reply) => {
    const { id } = req.params as AvisIdParamInput;
    return reply.send(await service.update(req.userId, id, req.body as UpdateAvisInput));
  });

  app.delete('/avis/:id', {
    onRequest: [authGuard],
    config: { zodSchema: { params: AvisIdParam }, apiDocs: { successStatus: 204, errors: [401, 403, 404] } },
  }, async (req, reply) => {
    const { id } = req.params as AvisIdParamInput;
    await service.delete(req.userId, id);
    return reply.code(204).send();
  });

  // ── Shop owner ──

  app.get('/shops/:shopId/avis', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ShopRouteParam, querystring: OwnerAvisListQuery, response: PaginatedOwnerAvisResponse },
      apiDocs: { summary: 'Reviews of a shop, for its owner', errors: [401, 403, 404] },
    },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.send(await service.listForShop(req.userId, shopId, req.query as OwnerAvisListQueryInput));
  });

  app.put('/avis/:id/reply', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: AvisIdParam, body: ReplyAvisRequest, response: AvisResponse },
      apiDocs: { summary: "Add or replace the owner's public reply", errors: [400, 401, 403, 404, 409] },
    },
  }, async (req, reply) => {
    const { id } = req.params as AvisIdParamInput;
    return reply.send(await service.reply(req.userId, id, req.body as ReplyAvisInput));
  });

  app.delete('/avis/:id/reply', {
    onRequest: ownerOnly,
    config: { zodSchema: { params: AvisIdParam, response: AvisResponse }, apiDocs: { errors: [401, 403, 404] } },
  }, async (req, reply) => {
    const { id } = req.params as AvisIdParamInput;
    return reply.send(await service.deleteReply(req.userId, id));
  });

  /** The owner of the reviewed shop flags it for the platform. */
  app.post('/avis/:id/report', {
    onRequest: [authGuard, requireRole('PROPRIETAIRE')],
    config: {
      zodSchema: { params: AvisIdParam, body: ReportAvisRequest, response: AvisResponse },
      apiDocs: { errors: [400, 401, 403, 404, 409] },
    },
  }, async (req, reply) => {
    const { id } = req.params as AvisIdParamInput;
    return reply.send(await service.report(req.userId, id, req.body as ReportAvisInput));
  });
}
