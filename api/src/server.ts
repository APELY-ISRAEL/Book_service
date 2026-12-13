import 'dotenv/config';
import { setDefaultResultOrder } from 'node:dns';
import Fastify, { type FastifyError } from 'fastify';
import cors from '@fastify/cors';
import zodValidationPlugin from './plugins/zod-validation.plugin.js';
import swaggerPlugin from './plugins/swagger.plugin.js';
import repositoriesPlugin from './plugins/repositories.js';
import { assertUserAuthConfig } from './middleware/auth.js';
import { assertAdminAuthConfig } from './middleware/admin-auth.js';
import { AppError, isForeignKeyViolation, isUniqueViolation } from './lib/errors.js';
import { closeDatabase } from './db/index.js';
import { userController } from './controllers/user.controller.js';
import { adminController } from './controllers/admin.controller.js';
import { adminPlatformController } from './controllers/admin-platform.controller.js';
import { categorieController } from './controllers/categorie.controller.js';
import { shopController } from './controllers/shop.controller.js';
import { shopPhotoController } from './controllers/shop-photo.controller.js';
import { serviceController } from './controllers/service.controller.js';
import { servicePhotoController } from './controllers/service-photo.controller.js';
import { availabilityController } from './controllers/availability.controller.js';
import { bookingController } from './controllers/booking.controller.js';
import { avisController } from './controllers/avis.controller.js';
import { favorisController } from './controllers/favoris.controller.js';
import { notificationController } from './controllers/notification.controller.js';
import { ownerProfileController } from './controllers/owner-profile.controller.js';
import { subscriptionController } from './controllers/subscription.controller.js';
import { shopSettingsController } from './controllers/shop-settings.controller.js';
import { shopClosureController } from './controllers/shop-closure.controller.js';
import { staffMemberController } from './controllers/staff-member.controller.js';
import { staffInvitationController } from './controllers/staff-invitation.controller.js';
import { serviceStaffController } from './controllers/service-staff.controller.js';
import { shopClientNoteController } from './controllers/shop-client-note.controller.js';
import { paymentController } from './controllers/payment.controller.js';
import { slotAlertController } from './controllers/slot-alert.controller.js';
import { pushTokenController } from './controllers/push-token.controller.js';
import { notificationPreferenceController } from './controllers/notification-preference.controller.js';
import { proprietaireController } from './controllers/proprietaire.controller.js';
import { adminSessionController } from './controllers/admin-session.controller.js';
import { adminModerationController } from './controllers/admin-moderation.controller.js';
import { auditLogController } from './controllers/audit-log.controller.js';
import { platformSettingsController } from './controllers/platform-settings.controller.js';

// Outgoing calls (Brevo, S3…) over IPv4 first: Brevo only accepts the IPs authorised
// on the account, and the machine's IPv6 addresses rotate.
setDefaultResultOrder('ipv4first');

// Fail fast on missing secrets in production.
assertUserAuthConfig();
assertAdminAuthConfig();

const app = Fastify({
  logger: { level: process.env.LOG_LEVEL || 'info' },
});

// ── Plugins ──
// Swagger must be registered before the routes it documents.

await app.register(cors, {
  origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim()) : true,
  // The default only allows GET, HEAD and POST: browsers would block the other routes.
  methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'],
});
await app.register(zodValidationPlugin);
await app.register(swaggerPlugin);
await app.register(repositoriesPlugin);

// ── Errors ──
// Services throw AppError subclasses → `{ error }` with their status code.

app.setErrorHandler((err: FastifyError, request, reply) => {
  if (err instanceof AppError) {
    return reply.code(err.statusCode).send({ error: err.message });
  }
  if (isUniqueViolation(err)) {
    return reply.code(409).send({ error: 'Resource already exists' });
  }
  if (isForeignKeyViolation(err)) {
    return reply.code(409).send({ error: 'Resource is referenced by other records' });
  }
  // Fastify's own client errors (invalid JSON, payload too large, ...).
  if (err.statusCode && err.statusCode >= 400 && err.statusCode < 500) {
    return reply.code(err.statusCode).send({ error: err.message });
  }

  request.log.error(err);
  return reply.code(500).send({ error: 'Internal server error' });
});

// ── Routes ──

app.get('/health', async () => ({ status: 'ok' }));

await app.register(userController);
await app.register(adminController);
await app.register(adminPlatformController);
await app.register(categorieController);
await app.register(shopController);
await app.register(shopPhotoController);
await app.register(serviceController);
await app.register(servicePhotoController);
await app.register(availabilityController);
await app.register(bookingController);
await app.register(avisController);
await app.register(favorisController);
await app.register(notificationController);
await app.register(ownerProfileController);
await app.register(subscriptionController);
await app.register(shopSettingsController);
await app.register(shopClosureController);
await app.register(staffMemberController);
await app.register(staffInvitationController);
await app.register(serviceStaffController);
await app.register(shopClientNoteController);
await app.register(paymentController);
await app.register(slotAlertController);
await app.register(pushTokenController);
await app.register(notificationPreferenceController);
await app.register(proprietaireController);
await app.register(adminSessionController);
await app.register(adminModerationController);
await app.register(auditLogController);
await app.register(platformSettingsController);

// ── Start / stop ──

const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '0.0.0.0';

try {
  await app.listen({ port, host });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, async () => {
    await app.close();
    await closeDatabase();
    process.exit(0);
  });
}
