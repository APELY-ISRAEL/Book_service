import type { FastifyInstance } from 'fastify';
import {
  AdminAvisListQuery,
  AdminAvisResponse,
  AdminOwnerListQuery,
  AdminOwnerResponse,
  AdminShopListQuery,
  AdminShopResponse,
  AdminSubscriptionListQuery,
  ModerateAvisRequest,
  PaginatedAdminAvisResponse,
  PaginatedAdminOwnersResponse,
  PaginatedAdminShopsResponse,
  PaginatedAdminSubscriptionsResponse,
  UpdateShopStatusRequest,
  UpdateShopVerificationRequest,
  type AdminAvisListQueryInput,
  type AdminOwnerListQueryInput,
  type AdminShopListQueryInput,
  type AdminSubscriptionListQueryInput,
  type ModerateAvisInput,
  type UpdateShopStatusInput,
  type UpdateShopVerificationInput,
} from '../contracts/v1/admin/index.js';
import { ShopIdParam, type ShopIdParamInput } from '../contracts/v1/shop/index.js';
import { AvisIdParam, type AvisIdParamInput } from '../contracts/v1/avis/index.js';
import { UserIdParam, type UserIdParamInput } from '../contracts/v1/user/index.js';
import { AdminShopService } from '../services/admin-shop.service.js';
import { AdminOwnerService } from '../services/admin-owner.service.js';
import { AdminAvisService } from '../services/admin-avis.service.js';
import { AdminSubscriptionService } from '../services/admin-subscription.service.js';
import { adminAuthGuard } from '../middleware/admin-auth.js';

/**
 * Platform moderation for admins: validate/suspend shops, follow owners and
 * their subscriptions, rule on reported reviews. Every write goes to the audit log.
 */
export async function adminModerationController(app: FastifyInstance) {
  const shops = new AdminShopService(app.shopRepo, app.auditLogRepo);
  const owners = new AdminOwnerService(app.userRepo, app.ownerProfileRepo, app.subscriptionRepo);
  const avis = new AdminAvisService(app.avisRepo, app.auditLogRepo);
  const subscriptions = new AdminSubscriptionService(app.subscriptionRepo);

  // ── Shops ──

  app.get('/admin/shops', {
    onRequest: [adminAuthGuard],
    config: { zodSchema: { querystring: AdminShopListQuery, response: PaginatedAdminShopsResponse }, apiDocs: { errors: [401] } },
  }, async (req, reply) => {
    return reply.send(await shops.list(req.query as AdminShopListQueryInput));
  });

  app.get('/admin/shops/:id', {
    onRequest: [adminAuthGuard],
    config: { zodSchema: { params: ShopIdParam, response: AdminShopResponse }, apiDocs: { errors: [401, 404] } },
  }, async (req, reply) => {
    const { id } = req.params as ShopIdParamInput;
    return reply.send(await shops.get(id));
  });

  app.patch('/admin/shops/:id/status', {
    onRequest: [adminAuthGuard],
    config: {
      zodSchema: { params: ShopIdParam, body: UpdateShopStatusRequest, response: AdminShopResponse },
      apiDocs: { summary: 'Validate (active) or suspend a shop', errors: [400, 401, 404] },
    },
  }, async (req, reply) => {
    const { id } = req.params as ShopIdParamInput;
    return reply.send(await shops.setStatus(req.adminId, id, req.body as UpdateShopStatusInput));
  });

  app.patch('/admin/shops/:id/verification', {
    onRequest: [adminAuthGuard],
    config: {
      zodSchema: { params: ShopIdParam, body: UpdateShopVerificationRequest, response: AdminShopResponse },
      apiDocs: { summary: 'Grant / remove the « vérifié » badge', errors: [400, 401, 404] },
    },
  }, async (req, reply) => {
    const { id } = req.params as ShopIdParamInput;
    return reply.send(await shops.setVerified(req.adminId, id, req.body as UpdateShopVerificationInput));
  });

  // ── Owners ──

  app.get('/admin/owners', {
    onRequest: [adminAuthGuard],
    config: { zodSchema: { querystring: AdminOwnerListQuery, response: PaginatedAdminOwnersResponse }, apiDocs: { errors: [401] } },
  }, async (req, reply) => {
    return reply.send(await owners.list(req.query as AdminOwnerListQueryInput));
  });

  app.get('/admin/owners/:id', {
    onRequest: [adminAuthGuard],
    config: { zodSchema: { params: UserIdParam, response: AdminOwnerResponse }, apiDocs: { errors: [401, 404] } },
  }, async (req, reply) => {
    const { id } = req.params as UserIdParamInput;
    return reply.send(await owners.get(id));
  });

  // ── Reviews ──

  app.get('/admin/avis', {
    onRequest: [adminAuthGuard],
    config: {
      zodSchema: { querystring: AdminAvisListQuery, response: PaginatedAdminAvisResponse },
      apiDocs: { summary: 'Reviews by moderation status (default: reported)', errors: [401] },
    },
  }, async (req, reply) => {
    return reply.send(await avis.list(req.query as AdminAvisListQueryInput));
  });

  app.patch('/admin/avis/:id/moderation', {
    onRequest: [adminAuthGuard],
    config: {
      zodSchema: { params: AvisIdParam, body: ModerateAvisRequest, response: AdminAvisResponse },
      apiDocs: { summary: 'Keep or remove a reported review', errors: [400, 401, 404, 409] },
    },
  }, async (req, reply) => {
    const { id } = req.params as AvisIdParamInput;
    return reply.send(await avis.moderate(req.adminId, id, req.body as ModerateAvisInput));
  });

  // ── Subscriptions ──

  app.get('/admin/subscriptions', {
    onRequest: [adminAuthGuard],
    config: {
      zodSchema: { querystring: AdminSubscriptionListQuery, response: PaginatedAdminSubscriptionsResponse },
      apiDocs: { errors: [401] },
    },
  }, async (req, reply) => {
    return reply.send(await subscriptions.list(req.query as AdminSubscriptionListQueryInput));
  });
}
