import type { FastifyInstance } from 'fastify';
import {
  ShopSettingsResponse,
  UpdateShopSettingsRequest,
  type UpdateShopSettingsInput,
} from '../contracts/v1/shop-settings/index.js';
import { ShopRouteParam, type ShopRouteParamInput } from '../contracts/v1/shop/index.js';
import { ShopSettingsService } from '../services/shop-settings.service.js';
import { authGuard, requireRole } from '../middleware/auth.js';

/** Booking, reminder and accounting settings of a shop (owner « Paramètres » page). */
export async function shopSettingsController(app: FastifyInstance) {
  const service = new ShopSettingsService(app.shopSettingsRepo, app.shopRepo);
  const ownerOnly = [authGuard, requireRole('PROPRIETAIRE')];

  app.get('/shops/:shopId/settings', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ShopRouteParam, response: ShopSettingsResponse },
      apiDocs: { errors: [401, 403, 404] },
    },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.send(await service.get(req.userId, shopId));
  });

  app.patch('/shops/:shopId/settings', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ShopRouteParam, body: UpdateShopSettingsRequest, response: ShopSettingsResponse },
      apiDocs: { errors: [400, 401, 403, 404] },
    },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.send(await service.update(req.userId, shopId, req.body as UpdateShopSettingsInput));
  });
}
