import type { FastifyInstance } from 'fastify';
import {
  CreateServicePhotoRequest,
  ReorderServicePhotosRequest,
  ServicePhotoListResponse,
  ServicePhotoParams,
  ServicePhotoResponse,
  ServicePhotoUploadUrlRequest,
  ServicePhotoUploadUrlResponse,
  UpdateServicePhotoRequest,
  type CreateServicePhotoInput,
  type ReorderServicePhotosInput,
  type ServicePhotoParamsInput,
  type ServicePhotoUploadUrlInput,
  type UpdateServicePhotoInput,
} from '../contracts/v1/service-photo/index.js';
import { ServiceRouteParam, type ServiceRouteParamInput } from '../contracts/v1/service/index.js';
import { ServicePhotoService } from '../services/service-photo.service.js';
import { authGuard, requireRole } from '../middleware/auth.js';
import { storageGuard } from './shared.js';

/**
 * Service gallery. Upload flow: POST .../upload-url → client PUTs the file to the
 * signed URL → POST .../photos with the returned objectKey.
 */
export async function servicePhotoController(app: FastifyInstance) {
  const service = new ServicePhotoService(app.servicePhotoRepo, app.serviceRepo, app.shopRepo);
  const ownerOnly = [storageGuard, authGuard, requireRole('PROPRIETAIRE')];

  app.get('/services/:serviceId/photos', {
    onRequest: [storageGuard],
    config: { zodSchema: { params: ServiceRouteParam, response: ServicePhotoListResponse }, apiDocs: { errors: [404, 503] } },
  }, async (req, reply) => {
    const { serviceId } = req.params as ServiceRouteParamInput;
    return reply.send(await service.list(serviceId));
  });

  app.post('/services/:serviceId/photos/upload-url', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ServiceRouteParam, body: ServicePhotoUploadUrlRequest, response: ServicePhotoUploadUrlResponse },
      apiDocs: { successStatus: 201, errors: [400, 401, 403, 404, 503] },
    },
  }, async (req, reply) => {
    const { serviceId } = req.params as ServiceRouteParamInput;
    return reply.code(201).send(await service.createUploadUrl(req.userId, serviceId, req.body as ServicePhotoUploadUrlInput));
  });

  app.post('/services/:serviceId/photos', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ServiceRouteParam, body: CreateServicePhotoRequest, response: ServicePhotoResponse },
      apiDocs: { successStatus: 201, errors: [400, 401, 403, 404, 503] },
    },
  }, async (req, reply) => {
    const { serviceId } = req.params as ServiceRouteParamInput;
    return reply.code(201).send(await service.create(req.userId, serviceId, req.body as CreateServicePhotoInput));
  });

  app.put('/services/:serviceId/photos/order', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ServiceRouteParam, body: ReorderServicePhotosRequest, response: ServicePhotoListResponse },
      apiDocs: { errors: [400, 401, 403, 404, 503] },
    },
  }, async (req, reply) => {
    const { serviceId } = req.params as ServiceRouteParamInput;
    return reply.send(await service.reorder(req.userId, serviceId, req.body as ReorderServicePhotosInput));
  });

  app.patch('/services/:serviceId/photos/:photoId', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ServicePhotoParams, body: UpdateServicePhotoRequest, response: ServicePhotoResponse },
      apiDocs: { errors: [400, 401, 403, 404, 503] },
    },
  }, async (req, reply) => {
    const { serviceId, photoId } = req.params as ServicePhotoParamsInput;
    return reply.send(await service.update(req.userId, serviceId, photoId, req.body as UpdateServicePhotoInput));
  });

  app.delete('/services/:serviceId/photos/:photoId', {
    onRequest: ownerOnly,
    config: { zodSchema: { params: ServicePhotoParams }, apiDocs: { successStatus: 204, errors: [401, 403, 404, 503] } },
  }, async (req, reply) => {
    const { serviceId, photoId } = req.params as ServicePhotoParamsInput;
    await service.delete(req.userId, serviceId, photoId);
    return reply.code(204).send();
  });
}
