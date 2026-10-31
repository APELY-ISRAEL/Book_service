import type { FastifyInstance } from 'fastify';
import {
  AgendaQuery,
  AgendaResponse,
  OwnerDashboardQuery,
  OwnerDashboardResponse,
  OwnerSetupStatusResponse,
  PaginatedShopClientsResponse,
  ShopClientDetailResponse,
  ShopClientListQuery,
  type AgendaQueryInput,
  type OwnerDashboardQueryInput,
  type ShopClientListQueryInput,
} from '../contracts/v1/proprietaire/index.js';
import { ShopRouteParam, type ShopRouteParamInput } from '../contracts/v1/shop/index.js';
import { ShopClientParam, type ShopClientParamInput } from '../contracts/v1/shop-client-note/index.js';
import { ProprietaireService } from '../services/proprietaire.service.js';
import { authGuard, requireRole } from '../middleware/auth.js';

/** Owner web app views: dashboard, agenda and clients of a shop. */
export async function proprietaireController(app: FastifyInstance) {
  const service = new ProprietaireService(
    app.shopRepo,
    app.bookingRepo,
    app.paymentRepo,
    app.avisRepo,
    app.shopClosureRepo,
    app.shopClientNoteRepo,
    app.availabilityRepo,
    app.serviceRepo,
    app.subscriptionRepo,
    app.shopSettingsRepo,
  );
  const ownerOnly = [authGuard, requireRole('PROPRIETAIRE')];

  app.get('/owner/dashboard', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { querystring: OwnerDashboardQuery, response: OwnerDashboardResponse },
      apiDocs: { summary: 'Today / this month, all shops or one (`shopId`)', errors: [401, 403, 404] },
    },
  }, async (req, reply) => {
    return reply.send(await service.dashboard(req.userId, req.query as OwnerDashboardQueryInput));
  });

  app.get('/owner/setup-status', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { response: OwnerSetupStatusResponse },
      apiDocs: { summary: 'What is left to set up before taking bookings', errors: [401, 403] },
    },
  }, async (req, reply) => {
    return reply.send(await service.setupStatus(req.userId));
  });

  // ── Shop ──

  app.get('/shops/:shopId/agenda', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ShopRouteParam, querystring: AgendaQuery, response: AgendaResponse },
      apiDocs: { errors: [400, 401, 403, 404] },
    },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.send(await service.agenda(req.userId, shopId, req.query as AgendaQueryInput));
  });

  app.get('/shops/:shopId/clients', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ShopRouteParam, querystring: ShopClientListQuery, response: PaginatedShopClientsResponse },
      apiDocs: { errors: [401, 403, 404] },
    },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.send(await service.listClients(req.userId, shopId, req.query as ShopClientListQueryInput));
  });

  app.get('/shops/:shopId/clients/:userId', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ShopClientParam, response: ShopClientDetailResponse },
      apiDocs: { errors: [401, 403, 404] },
    },
  }, async (req, reply) => {
    const { shopId, userId } = req.params as ShopClientParamInput;
    return reply.send(await service.getClient(req.userId, shopId, userId));
  });
}
