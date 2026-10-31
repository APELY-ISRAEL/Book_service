import type { FastifyInstance } from 'fastify';
import {
  CreateSlotAlertRequest,
  SlotAlertIdParam,
  SlotAlertListQuery,
  SlotAlertListResponse,
  SlotAlertResponse,
  UpdateSlotAlertRequest,
  type CreateSlotAlertInput,
  type SlotAlertIdParamInput,
  type SlotAlertListQueryInput,
  type UpdateSlotAlertInput,
} from '../contracts/v1/slot-alert/index.js';
import { SlotAlertService } from '../services/slot-alert.service.js';
import { authGuard } from '../middleware/auth.js';

/** The current user's « prévenez-moi si un créneau se libère » alerts. */
export async function slotAlertController(app: FastifyInstance) {
  const service = new SlotAlertService(app.slotAlertRepo, app.shopRepo, app.serviceRepo);

  app.get('/me/slot-alerts', {
    onRequest: [authGuard],
    config: { zodSchema: { querystring: SlotAlertListQuery, response: SlotAlertListResponse }, apiDocs: { errors: [401] } },
  }, async (req, reply) => {
    return reply.send(await service.list(req.userId, req.query as SlotAlertListQueryInput));
  });

  app.post('/me/slot-alerts', {
    onRequest: [authGuard],
    config: {
      zodSchema: { body: CreateSlotAlertRequest, response: SlotAlertResponse },
      apiDocs: { successStatus: 201, errors: [400, 401, 404] },
    },
  }, async (req, reply) => {
    return reply.code(201).send(await service.create(req.userId, req.body as CreateSlotAlertInput));
  });

  app.patch('/me/slot-alerts/:id', {
    onRequest: [authGuard],
    config: {
      zodSchema: { params: SlotAlertIdParam, body: UpdateSlotAlertRequest, response: SlotAlertResponse },
      apiDocs: { errors: [400, 401, 404] },
    },
  }, async (req, reply) => {
    const { id } = req.params as SlotAlertIdParamInput;
    return reply.send(await service.update(req.userId, id, req.body as UpdateSlotAlertInput));
  });

  app.delete('/me/slot-alerts/:id', {
    onRequest: [authGuard],
    config: { zodSchema: { params: SlotAlertIdParam }, apiDocs: { successStatus: 204, errors: [401, 404] } },
  }, async (req, reply) => {
    const { id } = req.params as SlotAlertIdParamInput;
    await service.delete(req.userId, id);
    return reply.code(204).send();
  });
}
