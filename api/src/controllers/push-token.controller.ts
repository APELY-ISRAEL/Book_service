import type { FastifyInstance } from 'fastify';
import {
  PushTokenResponse,
  RegisterPushTokenRequest,
  UnregisterPushTokenRequest,
  type RegisterPushTokenInput,
  type UnregisterPushTokenInput,
} from '../contracts/v1/push-token/index.js';
import { PushTokenService } from '../services/push-token.service.js';
import { authGuard } from '../middleware/auth.js';

/** Devices of the current user that receive push notifications. */
export async function pushTokenController(app: FastifyInstance) {
  const service = new PushTokenService(app.pushTokenRepo);

  app.post('/me/push-tokens', {
    onRequest: [authGuard],
    config: {
      zodSchema: { body: RegisterPushTokenRequest, response: PushTokenResponse },
      apiDocs: { summary: 'Register this device (upsert on token)', errors: [400, 401] },
    },
  }, async (req, reply) => {
    return reply.send(await service.register(req.userId, req.body as RegisterPushTokenInput));
  });

  /** Called on logout. POST rather than DELETE so the body is never dropped by a client. */
  app.post('/me/push-tokens/unregister', {
    onRequest: [authGuard],
    config: { zodSchema: { body: UnregisterPushTokenRequest }, apiDocs: { successStatus: 204, errors: [400, 401] } },
  }, async (req, reply) => {
    await service.unregister(req.userId, req.body as UnregisterPushTokenInput);
    return reply.code(204).send();
  });
}
