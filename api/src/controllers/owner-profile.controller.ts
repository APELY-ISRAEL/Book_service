import type { FastifyInstance } from 'fastify';
import {
  OwnerProfileResponse,
  UpdateOnboardingStepRequest,
  UpdateOwnerProfileRequest,
  DeactivateAccountRequest,
  type DeactivateAccountInput,
  type UpdateOnboardingStepInput,
  type UpdateOwnerProfileInput,
} from '../contracts/v1/owner-profile/index.js';
import { OwnerAccountService } from '../services/owner-account.service.js';
import { OwnerProfileService } from '../services/owner-profile.service.js';
import { authGuard, requireRole } from '../middleware/auth.js';

/** Company, billing and onboarding progress of the current PROPRIETAIRE. */
export async function ownerProfileController(app: FastifyInstance) {
  const service = new OwnerProfileService(app.ownerProfileRepo);
  const ownerOnly = [authGuard, requireRole('PROPRIETAIRE')];
  const account = new OwnerAccountService(app.userRepo, app.shopRepo, app.bookingRepo, app.userRefreshSessionRepo);

  app.post('/me/deactivate', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { body: DeactivateAccountRequest },
      apiDocs: { summary: 'Deactivate the account: shops suspended, sessions closed. Only an admin can reactivate it', successStatus: 204, errors: [400, 401, 403, 409] },
    },
  }, async (req, reply) => {
    await account.deactivate(req.userId, req.body as DeactivateAccountInput);
    return reply.code(204).send();
  });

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
