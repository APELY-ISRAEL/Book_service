import type { FastifyInstance } from 'fastify';
import {
  ServiceStaffResponse,
  SetServiceStaffRequest,
  SetStaffServicesRequest,
  StaffServicesResponse,
  type SetServiceStaffInput,
  type SetStaffServicesInput,
} from '../contracts/v1/service-staff/index.js';
import { ServiceRouteParam, type ServiceRouteParamInput } from '../contracts/v1/service/index.js';
import { StaffRouteParam, type StaffRouteParamInput } from '../contracts/v1/staff-member/index.js';
import { ServiceStaffService } from '../services/service-staff.service.js';
import { authGuard, requireRole } from '../middleware/auth.js';

/** Which professional performs which service (both directions). */
export async function serviceStaffController(app: FastifyInstance) {
  const service = new ServiceStaffService(app.serviceStaffRepo, app.serviceRepo, app.staffMemberRepo, app.shopRepo);
  const ownerOnly = [authGuard, requireRole('PROPRIETAIRE')];

  app.get('/services/:serviceId/staff', {
    config: { zodSchema: { params: ServiceRouteParam, response: ServiceStaffResponse }, apiDocs: { errors: [404] } },
  }, async (req, reply) => {
    const { serviceId } = req.params as ServiceRouteParamInput;
    return reply.send(await service.staffOfService(serviceId));
  });

  app.get('/staff/:staffId/services', {
    config: { zodSchema: { params: StaffRouteParam, response: StaffServicesResponse }, apiDocs: { errors: [404] } },
  }, async (req, reply) => {
    const { staffId } = req.params as StaffRouteParamInput;
    return reply.send(await service.servicesOfStaff(staffId));
  });

  // ── Owner ──

  app.put('/services/:serviceId/staff', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ServiceRouteParam, body: SetServiceStaffRequest, response: ServiceStaffResponse },
      apiDocs: { summary: 'Replace the professionals of a service', errors: [400, 401, 403, 404] },
    },
  }, async (req, reply) => {
    const { serviceId } = req.params as ServiceRouteParamInput;
    return reply.send(await service.setStaffOfService(req.userId, serviceId, req.body as SetServiceStaffInput));
  });

  app.put('/staff/:staffId/services', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: StaffRouteParam, body: SetStaffServicesRequest, response: StaffServicesResponse },
      apiDocs: { summary: 'Replace the services of a professional', errors: [400, 401, 403, 404] },
    },
  }, async (req, reply) => {
    const { staffId } = req.params as StaffRouteParamInput;
    return reply.send(await service.setServicesOfStaff(req.userId, staffId, req.body as SetStaffServicesInput));
  });
}
