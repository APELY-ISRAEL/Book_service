import type { FastifyInstance } from 'fastify';
import {
  AddFavoriRequest,
  FavoriListResponse,
  FavoriParam,
  FavoriResponse,
  type AddFavoriInput,
  type FavoriParamInput,
} from '../contracts/v1/favoris/index.js';
import { FavorisService } from '../services/favoris.service.js';
import { authGuard } from '../middleware/auth.js';

/** The current user's favorite shops. */
export async function favorisController(app: FastifyInstance) {
  const service = new FavorisService(app.favorisRepo, app.shopRepo);

  app.get('/me/favoris', {
    onRequest: [authGuard],
    config: { zodSchema: { response: FavoriListResponse }, apiDocs: { errors: [401] } },
  }, async (req, reply) => {
    return reply.send(await service.list(req.userId));
  });

  app.post('/me/favoris', {
    onRequest: [authGuard],
    config: {
      zodSchema: { body: AddFavoriRequest, response: FavoriResponse },
      apiDocs: { successStatus: 201, errors: [400, 401, 404] },
    },
  }, async (req, reply) => {
    const { shopId } = req.body as AddFavoriInput;
    return reply.code(201).send(await service.add(req.userId, shopId));
  });

  app.delete('/me/favoris/:shopId', {
    onRequest: [authGuard],
    config: { zodSchema: { params: FavoriParam }, apiDocs: { successStatus: 204, errors: [401, 404] } },
  }, async (req, reply) => {
    const { shopId } = req.params as FavoriParamInput;
    await service.remove(req.userId, shopId);
    return reply.code(204).send();
  });
}
