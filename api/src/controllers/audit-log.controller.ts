import type { FastifyInstance } from 'fastify';
import {
  AuditLogListQuery,
  PaginatedAuditLogsResponse,
  type AuditLogListQueryInput,
} from '../contracts/v1/audit-log/index.js';
import { AuditLogService } from '../services/audit-log.service.js';
import { adminAuthGuard } from '../middleware/admin-auth.js';

/** « Activité récente » of the admin console (read-only; rows are written by admin services). */
export async function auditLogController(app: FastifyInstance) {
  const service = new AuditLogService(app.auditLogRepo);

  app.get('/admin/audit-logs', {
    onRequest: [adminAuthGuard],
    config: { zodSchema: { querystring: AuditLogListQuery, response: PaginatedAuditLogsResponse }, apiDocs: { errors: [401] } },
  }, async (req, reply) => {
    return reply.send(await service.list(req.query as AuditLogListQueryInput));
  });
}
