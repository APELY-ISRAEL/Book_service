import type { FastifyInstance } from 'fastify';
import {
  OwnerProfileResponse,
  UpdateOnboardingStepRequest,
  UpdateOwnerProfileRequest,
  type UpdateOnboardingStepInput,
  type UpdateOwnerProfileInput,
} from '../contracts/v1/owner-profile/index.js';
import { OwnerProfileService } from '../services/owner-profile.service.js';
import { authGuard, requireRole } from '../middleware/auth.js';

/** Company, billing and onboarding progress of the current PROPRIETAIRE. */
export async function ownerProfileController(app: FastifyInstance) {
  const service = new OwnerProfileService(app.ownerProfileRepo);
  const ownerOnly = [authGuard, requireRole('PROPRIETAIRE')];

  app.get('/me/owner-profile', {
    onRequest: ownerOnly,
    config: { zodSchema: { response: OwnerProfileResponse }, apiDocs: { errors: [401, 403, 404] } },
  }, async (req, reply) => {
    return reply.send(await service.get(req.userId));
  });

  app.patch('/me/owner-profile', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { body: UpdateOwnerProfileRequest, response: OwnerProfileResponse },
      apiDocs: { errors: [400, 401, 403, 404] },
    },
  }, async (req, reply) => {
    return reply.send(await service.update(req.userId, req.body as UpdateOwnerProfileInput));
  });

  app.patch('/me/owner-profile/onboarding', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { body: UpdateOnboardingStepRequest, response: OwnerProfileResponse },
      apiDocs: { summary: 'Move to an onboarding step (`done` sets onboardedAt)', errors: [400, 401, 403, 404] },
    },
  }, async (req, reply) => {
    return reply.send(await service.setOnboardingStep(req.userId, req.body as UpdateOnboardingStepInput));
  });
}
