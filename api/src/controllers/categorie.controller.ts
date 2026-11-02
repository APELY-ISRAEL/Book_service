import type { FastifyInstance } from 'fastify';
import {
  CategorieIdParam,
  CategorieListResponse,
  CategorieResponse,
  CreateCategorieRequest,
  UpdateCategorieRequest,
  type CategorieIdParamInput,
  type CreateCategorieInput,
  type UpdateCategorieInput,
} from '../contracts/v1/categorie/index.js';
import { CategorieService } from '../services/categorie.service.js';
import { adminAuthGuard } from '../middleware/admin-auth.js';

/**
 * Categories — public read, admin-managed (/admin/categories).
 * Service errors (CategorieError) are turned into `{ error }` by the global error handler.
 */
export async function categorieController(app: FastifyInstance) {
  const service = new CategorieService(app.categorieRepo, app.auditLogRepo);

  app.get('/categories', {
    config: { zodSchema: { response: CategorieListResponse } },
  }, async (_req, reply) => {
    return reply.send(await service.list());
  });

  app.get('/categories/:id', {
    config: { zodSchema: { params: CategorieIdParam, response: CategorieResponse }, apiDocs: { errors: [404] } },
  }, async (req, reply) => {
    const { id } = req.params as CategorieIdParamInput;
    return reply.send(await service.get(id));
  });

  // ── Admin ──

  app.post('/admin/categories', {
    onRequest: [adminAuthGuard],
    config: {
      zodSchema: { body: CreateCategorieRequest, response: CategorieResponse },
      apiDocs: { successStatus: 201, errors: [400, 401, 409] },
    },
  }, async (req, reply) => {
    return reply.code(201).send(await service.create(req.adminId, req.body as CreateCategorieInput));
  });

  app.patch('/admin/categories/:id', {
    onRequest: [adminAuthGuard],
    config: {
      zodSchema: { params: CategorieIdParam, body: UpdateCategorieRequest, response: CategorieResponse },
      apiDocs: { errors: [400, 401, 404, 409] },
    },
  }, async (req, reply) => {
    const { id } = req.params as CategorieIdParamInput;
    return reply.send(await service.update(req.adminId, id, req.body as UpdateCategorieInput));
  });

  app.delete('/admin/categories/:id', {
    onRequest: [adminAuthGuard],
    config: { zodSchema: { params: CategorieIdParam }, apiDocs: { successStatus: 204, errors: [401, 404, 409] } },
  }, async (req, reply) => {
    const { id } = req.params as CategorieIdParamInput;
    await service.delete(req.adminId, id);
    return reply.code(204).send();
  });
}
