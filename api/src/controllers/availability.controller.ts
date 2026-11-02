import type { FastifyInstance } from 'fastify';
import {
  AvailabilityIdParam,
  AvailabilityListQuery,
  AvailabilityListResponse,
  AvailabilityResponse,
  AvailableSlotsQuery,
  AvailableSlotsResponse,
  CreateAvailabilityRequest,
  UpdateAvailabilityRequest,
  type AvailabilityIdParamInput,
  type AvailabilityListQueryInput,
  type AvailableSlotsQueryInput,
  type CreateAvailabilityInput,
  type UpdateAvailabilityInput,
} from '../contracts/v1/availability/index.js';
import { ShopRouteParam, type ShopRouteParamInput } from '../contracts/v1/shop/index.js';
import { AvailabilityService } from '../services/availability.service.js';
import { authGuard, requireRole } from '../middleware/auth.js';

/** Opening hours of a shop + free booking slots of a service. */
export async function availabilityController(app: FastifyInstance) {
  const service = new AvailabilityService(
    app.availabilityRepo,
    app.shopRepo,
    app.serviceRepo,
    app.bookingRepo,
    app.staffMemberRepo,
    app.shopClosureRepo,
    app.shopSettingsRepo,
  );
  const ownerOnly = [authGuard, requireRole('PROPRIETAIRE')];

  app.get('/availabilities/slots', {
    config: {
      zodSchema: { querystring: AvailableSlotsQuery, response: AvailableSlotsResponse },
      apiDocs: { summary: 'Free start times for a service on a date', errors: [400, 404] },
    },
  }, async (req, reply) => {
    return reply.send(await service.getAvailableSlots(req.query as AvailableSlotsQueryInput));
  });

  app.get('/shops/:shopId/availabilities', {
    config: {
      zodSchema: { params: ShopRouteParam, querystring: AvailabilityListQuery, response: AvailabilityListResponse },
      apiDocs: { errors: [404] },
    },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.send(await service.list(shopId, req.query as AvailabilityListQueryInput));
  });

  // ── Owner ──

  app.post('/shops/:shopId/availabilities', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ShopRouteParam, body: CreateAvailabilityRequest, response: AvailabilityResponse },
      apiDocs: { successStatus: 201, errors: [400, 401, 403, 404, 409] },
    },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.code(201).send(await service.create(req.userId, shopId, req.body as CreateAvailabilityInput));
  });

  app.patch('/availabilities/:id', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: AvailabilityIdParam, body: UpdateAvailabilityRequest, response: AvailabilityResponse },
      apiDocs: { errors: [400, 401, 403, 404, 409] },
    },
  }, async (req, reply) => {
    const { id } = req.params as AvailabilityIdParamInput;
    return reply.send(await service.update(req.userId, id, req.body as UpdateAvailabilityInput));
  });

  app.delete('/availabilities/:id', {
    onRequest: ownerOnly,
    config: { zodSchema: { params: AvailabilityIdParam }, apiDocs: { successStatus: 204, errors: [401, 403, 404] } },
  }, async (req, reply) => {
    const { id } = req.params as AvailabilityIdParamInput;
    await service.delete(req.userId, id);
    return reply.code(204).send();
  });
}
