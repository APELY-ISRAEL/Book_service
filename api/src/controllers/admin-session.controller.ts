import type { FastifyInstance } from 'fastify';
import {
  AdminSessionIdParam,
  AdminSessionListResponse,
  RevokeAdminSessionsResponse,
  type AdminSessionIdParamInput,
} from '../contracts/v1/admin-session/index.js';
import { AdminSessionService } from '../services/admin-session.service.js';
import { adminAuthGuard } from '../middleware/admin-auth.js';

/** « Sessions ouvertes » of the current admin, and logout (revokes the current session). */
export async function adminSessionController(app: FastifyInstance) {
  const service = new AdminSessionService(app.adminSessionRepo);

  app.get('/admin/me/sessions', {
    onRequest: [adminAuthGuard],
    config: { zodSchema: { response: AdminSessionListResponse }, apiDocs: { errors: [401] } },
  }, async (req, reply) => {
    return reply.send(await service.list(req.adminId, req.adminSessionId));
  });

  app.delete('/admin/me/sessions/:id', {
    onRequest: [adminAuthGuard],
    config: { zodSchema: { params: AdminSessionIdParam }, apiDocs: { successStatus: 204, errors: [401, 404] } },
  }, async (req, reply) => {
    const { id } = req.params as AdminSessionIdParamInput;
    await service.revoke(req.adminId, id);
    return reply.code(204).send();
  });

  app.delete('/admin/me/sessions', {
    onRequest: [adminAuthGuard],
    config: {
      zodSchema: { response: RevokeAdminSessionsResponse },
      apiDocs: { summary: 'Log out every other session (keeps the current one)', errors: [401] },
    },
  }, async (req, reply) => {
    return reply.send(await service.revokeOthers(req.adminId, req.adminSessionId));
  });

  app.post('/admin/auth/logout', {
    onRequest: [adminAuthGuard],
    config: { apiDocs: { summary: 'Close the current session (the token stops working)', successStatus: 204, errors: [401] } },
  }, async (req, reply) => {
    await service.revoke(req.adminId, req.adminSessionId);
    return reply.code(204).send();
  });
}
