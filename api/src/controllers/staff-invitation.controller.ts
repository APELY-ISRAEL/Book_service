import type { FastifyInstance } from 'fastify';
import {
  AcceptStaffInvitationRequest,
  CreateStaffInvitationRequest,
  StaffInvitationIdParam,
  StaffInvitationListResponse,
  StaffInvitationPreviewResponse,
  StaffInvitationResponse,
  StaffInvitationTokenQuery,
  type AcceptStaffInvitationInput,
  type CreateStaffInvitationInput,
  type StaffInvitationIdParamInput,
  type StaffInvitationTokenQueryInput,
} from '../contracts/v1/staff-invitation/index.js';
import { StaffMemberResponse } from '../contracts/v1/staff-member/index.js';
import { ShopRouteParam, type ShopRouteParamInput } from '../contracts/v1/shop/index.js';
import { StaffInvitationService } from '../services/staff-invitation.service.js';
import { authGuard, requireRole } from '../middleware/auth.js';

/** Invite a professional by email; they accept with their own account. */
export async function staffInvitationController(app: FastifyInstance) {
  const service = new StaffInvitationService(app.staffInvitationRepo, app.staffMemberRepo, app.shopRepo, app.userRepo);
  const ownerOnly = [authGuard, requireRole('PROPRIETAIRE')];

  // ── Owner ──

  app.get('/shops/:shopId/invitations', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ShopRouteParam, response: StaffInvitationListResponse },
      apiDocs: { errors: [401, 403, 404] },
    },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.send(await service.list(req.userId, shopId));
  });

  app.post('/shops/:shopId/invitations', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ShopRouteParam, body: CreateStaffInvitationRequest, response: StaffInvitationResponse },
      apiDocs: { summary: 'Email an invitation link', successStatus: 201, errors: [400, 401, 403, 404, 409] },
    },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.code(201).send(await service.create(req.userId, shopId, req.body as CreateStaffInvitationInput));
  });

  app.delete('/invitations/:id', {
    onRequest: ownerOnly,
    config: { zodSchema: { params: StaffInvitationIdParam }, apiDocs: { successStatus: 204, errors: [401, 403, 404] } },
  }, async (req, reply) => {
    const { id } = req.params as StaffInvitationIdParamInput;
    await service.revoke(req.userId, id);
    return reply.code(204).send();
  });

  // ── Invitee ──

  app.get('/invitations/preview', {
    config: {
      zodSchema: { querystring: StaffInvitationTokenQuery, response: StaffInvitationPreviewResponse },
      apiDocs: { errors: [400, 404, 410] },
    },
  }, async (req, reply) => {
    const { token } = req.query as StaffInvitationTokenQueryInput;
    return reply.send(await service.preview(token));
  });

  app.post('/invitations/accept', {
    onRequest: [authGuard],
    config: {
      zodSchema: { body: AcceptStaffInvitationRequest, response: StaffMemberResponse },
      apiDocs: { summary: 'Join the shop team with the current account', errors: [400, 401, 404, 409, 410] },
    },
  }, async (req, reply) => {
    return reply.send(await service.accept(req.userId, req.body as AcceptStaffInvitationInput));
  });
}
