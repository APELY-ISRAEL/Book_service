import type { FastifyInstance } from 'fastify';
import {
  NotificationPreferenceListResponse,
  UpdateNotificationPreferencesRequest,
  type UpdateNotificationPreferencesInput,
} from '../contracts/v1/notification-preference/index.js';
import { NotificationPreferenceService } from '../services/notification-preference.service.js';
import { authGuard } from '../middleware/auth.js';

/** Per-channel notification switches of the current user (push, sms, email, waitlist). */
export async function notificationPreferenceController(app: FastifyInstance) {
  const service = new NotificationPreferenceService(app.notificationPreferenceRepo);

  app.get('/me/notification-preferences', {
    onRequest: [authGuard],
    config: { zodSchema: { response: NotificationPreferenceListResponse }, apiDocs: { errors: [401] } },
  }, async (req, reply) => {
    return reply.send(await service.list(req.userId));
  });

  app.patch('/me/notification-preferences', {
    onRequest: [authGuard],
    config: {
      zodSchema: { body: UpdateNotificationPreferencesRequest, response: NotificationPreferenceListResponse },
      apiDocs: { errors: [400, 401] },
    },
  }, async (req, reply) => {
    return reply.send(await service.update(req.userId, req.body as UpdateNotificationPreferencesInput));
  });
}
