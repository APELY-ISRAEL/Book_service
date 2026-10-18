import type { FastifyInstance } from 'fastify';
import {
  MarkNotificationsReadRequest,
  NotificationIdParam,
  NotificationListQuery,
  PaginatedNotificationsResponse,
  UnreadNotificationsCountResponse,
  type MarkNotificationsReadInput,
  type NotificationIdParamInput,
  type NotificationListQueryInput,
} from '../contracts/v1/notification/index.js';
import { NotificationService } from '../services/notification.service.js';
import { authGuard } from '../middleware/auth.js';

/** The current user's in-app notifications. */
export async function notificationController(app: FastifyInstance) {
  const service = new NotificationService(app.notificationRepo);

  app.get('/me/notifications', {
    onRequest: [authGuard],
    config: { zodSchema: { querystring: NotificationListQuery, response: PaginatedNotificationsResponse }, apiDocs: { errors: [401] } },
  }, async (req, reply) => {
    return reply.send(await service.list(req.userId, req.query as NotificationListQueryInput));
  });

  app.get('/me/notifications/unread-count', {
    onRequest: [authGuard],
    config: { zodSchema: { response: UnreadNotificationsCountResponse }, apiDocs: { errors: [401] } },
  }, async (req, reply) => {
    return reply.send(await service.unreadCount(req.userId));
  });

  /** Mark some (`ids`) or all notifications as read. */
  app.post('/me/notifications/read', {
    onRequest: [authGuard],
    config: { zodSchema: { body: MarkNotificationsReadRequest }, apiDocs: { errors: [400, 401] } },
  }, async (req, reply) => {
    return reply.send(await service.markRead(req.userId, req.body as MarkNotificationsReadInput));
  });

  app.delete('/me/notifications/:id', {
    onRequest: [authGuard],
    config: { zodSchema: { params: NotificationIdParam }, apiDocs: { successStatus: 204, errors: [401, 404] } },
  }, async (req, reply) => {
    const { id } = req.params as NotificationIdParamInput;
    await service.delete(req.userId, id);
    return reply.code(204).send();
  });
}
