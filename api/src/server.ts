import 'dotenv/config';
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

// Fail fast on missing secrets in production.
assertUserAuthConfig();
assertAdminAuthConfig();

const app = Fastify({
  logger: { level: process.env.LOG_LEVEL ?? 'info' },
});

// ── Plugins ──
// Swagger must be registered before the routes it documents.

await app.register(cors, {
  origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim()) : true,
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

// ── Start / stop ──

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '0.0.0.0';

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
