import type { FastifyInstance } from 'fastify';
import {
  ShopClientNoteResponse,
  ShopClientParam,
  UpsertShopClientNoteRequest,
  type ShopClientParamInput,
  type UpsertShopClientNoteInput,
} from '../contracts/v1/shop-client-note/index.js';
import { ShopClientNoteService } from '../services/shop-client-note.service.js';
import { authGuard, requireRole } from '../middleware/auth.js';

/** Private note of a shop about one of its clients. */
export async function shopClientNoteController(app: FastifyInstance) {
  const service = new ShopClientNoteService(app.shopClientNoteRepo, app.shopRepo);
  const ownerOnly = [authGuard, requireRole('PROPRIETAIRE')];

  app.get('/shops/:shopId/clients/:userId/note', {
    onRequest: ownerOnly,
    config: { zodSchema: { params: ShopClientParam, response: ShopClientNoteResponse }, apiDocs: { errors: [401, 403, 404] } },
  }, async (req, reply) => {
    const { shopId, userId } = req.params as ShopClientParamInput;
    return reply.send(await service.get(req.userId, shopId, userId));
  });

  app.put('/shops/:shopId/clients/:userId/note', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ShopClientParam, body: UpsertShopClientNoteRequest, response: ShopClientNoteResponse },
      apiDocs: { summary: 'Create or replace the note', errors: [400, 401, 403, 404] },
    },
  }, async (req, reply) => {
    const { shopId, userId } = req.params as ShopClientParamInput;
    return reply.send(await service.upsert(req.userId, shopId, userId, req.body as UpsertShopClientNoteInput));
  });

  app.delete('/shops/:shopId/clients/:userId/note', {
    onRequest: ownerOnly,
    config: { zodSchema: { params: ShopClientParam }, apiDocs: { successStatus: 204, errors: [401, 403, 404] } },
  }, async (req, reply) => {
    const { shopId, userId } = req.params as ShopClientParamInput;
    await service.delete(req.userId, shopId, userId);
    return reply.code(204).send();
  });
}
