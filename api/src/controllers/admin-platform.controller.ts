import type { FastifyInstance } from 'fastify';
import {
  AdminBookingListQuery,
  AdminUserResponse,
  PaginatedAdminBookingsResponse,
  PaginatedUsersResponse,
  PaginationQuery,
  PlatformStatsResponse,
  UpdateUserStatusRequest,
  type AdminBookingListQueryInput,
  type PaginationQueryInput,
  type UpdateUserStatusInput,
} from '../contracts/v1/admin/index.js';
import { UserIdParam, type UserIdParamInput } from '../contracts/v1/user/index.js';
import { AdminUserService } from '../services/admin-user.service.js';
import { PlatformStatsService } from '../services/platform-stats.service.js';
import { adminAuthGuard } from '../middleware/admin-auth.js';

/** Platform supervision for admins: dashboard stats and user moderation. */
export async function adminPlatformController(app: FastifyInstance) {
  const stats = new PlatformStatsService(app.userRepo, app.shopRepo, app.bookingRepo);
  const users = new AdminUserService(app.userRepo, app.userRefreshSessionRepo, app.auditLogRepo);

  app.get('/admin/stats', {
    onRequest: [adminAuthGuard],
    config: { zodSchema: { response: PlatformStatsResponse }, apiDocs: { errors: [401] } },
  }, async (_req, reply) => {
    return reply.send(await stats.getStats());
  });

  app.get('/admin/bookings', {
    onRequest: [adminAuthGuard],
    config: {
      zodSchema: { querystring: AdminBookingListQuery, response: PaginatedAdminBookingsResponse },
      apiDocs: { summary: 'Every booking of the platform (read only)', errors: [401] },
    },
  }, async (req, reply) => {
    return reply.send(await app.bookingRepo.findAllForAdmin(req.query as AdminBookingListQueryInput));
  });

  app.get('/admin/users', {
    onRequest: [adminAuthGuard],
    config: { zodSchema: { querystring: PaginationQuery, response: PaginatedUsersResponse }, apiDocs: { errors: [401] } },
  }, async (req, reply) => {
    return reply.send(await users.list(req.query as PaginationQueryInput));
  });

  app.get('/admin/users/:id', {
    onRequest: [adminAuthGuard],
    config: { zodSchema: { params: UserIdParam, response: AdminUserResponse }, apiDocs: { errors: [401, 404] } },
  }, async (req, reply) => {
    const { id } = req.params as UserIdParamInput;
    return reply.send(await users.get(id));
  });

  app.patch('/admin/users/:id/status', {
    onRequest: [adminAuthGuard],
    config: {
      zodSchema: { params: UserIdParam, body: UpdateUserStatusRequest, response: AdminUserResponse },
      apiDocs: { summary: 'Activate / deactivate a user (deactivation logs them out)', errors: [400, 401, 404] },
    },
  }, async (req, reply) => {
    const { id } = req.params as UserIdParamInput;
    return reply.send(await users.setStatus(req.adminId, id, req.body as UpdateUserStatusInput));
  });

  app.delete('/admin/users/:id', {
    onRequest: [adminAuthGuard],
    config: { zodSchema: { params: UserIdParam }, apiDocs: { successStatus: 204, errors: [401, 404, 409] } },
  }, async (req, reply) => {
    const { id } = req.params as UserIdParamInput;
    await users.delete(req.adminId, id);
    return reply.code(204).send();
  });
}
