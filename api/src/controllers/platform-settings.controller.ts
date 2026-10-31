import type { FastifyInstance } from 'fastify';
import {
  PlatformSettingsResponse,
  PlatformStatusResponse,
  UpdatePlatformSettingsRequest,
  type UpdatePlatformSettingsInput,
} from '../contracts/v1/platform-settings/index.js';
import { PlatformSettingsService } from '../services/platform-settings.service.js';
import { adminAuthGuard, superAdminGuard } from '../middleware/admin-auth.js';

/** Platform-wide settings: public status for the apps, editable by super admins. */
export async function platformSettingsController(app: FastifyInstance) {
  const service = new PlatformSettingsService(app.platformSettingsRepo, app.auditLogRepo);

  app.get('/platform/status', {
    config: { zodSchema: { response: PlatformStatusResponse }, apiDocs: { summary: 'Name, support email and maintenance flag' } },
  }, async (_req, reply) => {
    return reply.send(await service.status());
  });

  // ── Admin ──

  app.get('/admin/settings', {
    onRequest: [adminAuthGuard],
    config: { zodSchema: { response: PlatformSettingsResponse }, apiDocs: { errors: [401] } },
  }, async (_req, reply) => {
    return reply.send(await service.get());
  });

  app.patch('/admin/settings', {
    onRequest: [adminAuthGuard, superAdminGuard],
    config: {
      zodSchema: { body: UpdatePlatformSettingsRequest, response: PlatformSettingsResponse },
      apiDocs: { errors: [400, 401, 403] },
    },
  }, async (req, reply) => {
    return reply.send(await service.update(req.adminId, req.body as UpdatePlatformSettingsInput));
  });
}
