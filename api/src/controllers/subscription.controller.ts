import type { FastifyInstance } from 'fastify';
import {
  ChangeSubscriptionPlanRequest,
  StartSubscriptionRequest,
  SubscriptionCheckoutRequest,
  SubscriptionCheckoutResponse,
  SubscriptionPlanListResponse,
  SubscriptionResponse,
  type ChangeSubscriptionPlanInput,
  type StartSubscriptionInput,
  type SubscriptionCheckoutInput,
} from '../contracts/v1/subscription/index.js';
import { SubscriptionService } from '../services/subscription.service.js';
import { authGuard, requireRole } from '../middleware/auth.js';

/** Plans catalog + the current owner's platform subscription. */
export async function subscriptionController(app: FastifyInstance) {
  const service = new SubscriptionService(app.subscriptionRepo, app.ownerProfileRepo);
  const ownerOnly = [authGuard, requireRole('PROPRIETAIRE')];

  app.get('/subscription-plans', {
    config: { zodSchema: { response: SubscriptionPlanListResponse } },
  }, async (_req, reply) => {
    return reply.send(service.listPlans());
  });

  // ── Owner ──

  app.get('/me/subscription', {
    onRequest: ownerOnly,
    config: { zodSchema: { response: SubscriptionResponse }, apiDocs: { errors: [401, 403, 404] } },
  }, async (req, reply) => {
    return reply.send(await service.getMine(req.userId));
  });

  app.post('/me/subscription', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { body: StartSubscriptionRequest, response: SubscriptionResponse },
      apiDocs: { summary: 'Start the free trial on a plan', successStatus: 201, errors: [400, 401, 403, 409] },
    },
  }, async (req, reply) => {
    return reply.code(201).send(await service.start(req.userId, req.body as StartSubscriptionInput));
  });

  app.patch('/me/subscription/plan', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { body: ChangeSubscriptionPlanRequest, response: SubscriptionResponse },
      apiDocs: { errors: [400, 401, 403, 404] },
    },
  }, async (req, reply) => {
    return reply.send(await service.changePlan(req.userId, req.body as ChangeSubscriptionPlanInput));
  });

  app.post('/me/subscription/checkout', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { body: SubscriptionCheckoutRequest, response: SubscriptionCheckoutResponse },
      apiDocs: { summary: 'Open a payment session with the provider', errors: [400, 401, 403] },
    },
  }, async (req, reply) => {
    return reply.send(await service.createCheckout(req.userId, req.body as SubscriptionCheckoutInput));
  });

  app.post('/me/subscription/cancel', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { response: SubscriptionResponse },
      apiDocs: { summary: 'Cancel at the end of the current period', errors: [401, 403, 404] },
    },
  }, async (req, reply) => {
    return reply.send(await service.cancel(req.userId));
  });
}
