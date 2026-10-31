import type { FastifyInstance } from 'fastify';
import {
  CreateStaffMemberRequest,
  StaffMemberIdParam,
  StaffMemberListQuery,
  StaffMemberListResponse,
  StaffMemberResponse,
  UpdateStaffMemberRequest,
  type CreateStaffMemberInput,
  type StaffMemberIdParamInput,
  type StaffMemberListQueryInput,
  type UpdateStaffMemberInput,
} from '../contracts/v1/staff-member/index.js';
import { ShopRouteParam, type ShopRouteParamInput } from '../contracts/v1/shop/index.js';
import { StaffMemberService } from '../services/staff-member.service.js';
import { authGuard, requireRole } from '../middleware/auth.js';

/** The team of a shop. The public list lets clients pick a professional when booking. */
export async function staffMemberController(app: FastifyInstance) {
  const service = new StaffMemberService(app.staffMemberRepo, app.shopRepo, app.serviceStaffRepo, app.serviceRepo);
  const ownerOnly = [authGuard, requireRole('PROPRIETAIRE')];

  /** Public: the service should drop `email` for non-owners. */
  app.get('/shops/:shopId/staff', {
    config: {
      zodSchema: { params: ShopRouteParam, querystring: StaffMemberListQuery, response: StaffMemberListResponse },
      apiDocs: { errors: [404] },
    },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.send(await service.list(shopId, req.query as StaffMemberListQueryInput));
  });

  app.get('/staff/:id', {
    config: { zodSchema: { params: StaffMemberIdParam, response: StaffMemberResponse }, apiDocs: { errors: [404] } },
  }, async (req, reply) => {
    const { id } = req.params as StaffMemberIdParamInput;
    return reply.send(await service.get(id));
  });

  // ── Owner ──

  app.post('/shops/:shopId/staff', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ShopRouteParam, body: CreateStaffMemberRequest, response: StaffMemberResponse },
      apiDocs: { successStatus: 201, errors: [400, 401, 403, 404] },
    },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.code(201).send(await service.create(req.userId, shopId, req.body as CreateStaffMemberInput));
  });

  app.patch('/staff/:id', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: StaffMemberIdParam, body: UpdateStaffMemberRequest, response: StaffMemberResponse },
      apiDocs: { errors: [400, 401, 403, 404] },
    },
  }, async (req, reply) => {
    const { id } = req.params as StaffMemberIdParamInput;
    return reply.send(await service.update(req.userId, id, req.body as UpdateStaffMemberInput));
  });

  app.delete('/staff/:id', {
    onRequest: ownerOnly,
    config: { zodSchema: { params: StaffMemberIdParam }, apiDocs: { successStatus: 204, errors: [401, 403, 404, 409] } },
  }, async (req, reply) => {
    const { id } = req.params as StaffMemberIdParamInput;
    await service.delete(req.userId, id);
    return reply.code(204).send();
  });
}
