import type { FastifyInstance } from 'fastify';
import {
  CreatePaymentRequest,
  PaginatedPaymentsResponse,
  PaymentIdParam,
  PaymentListQuery,
  PaymentResponse,
  PaymentSummaryQuery,
  PaymentSummaryResponse,
  UpdatePaymentRequest,
  type CreatePaymentInput,
  type PaymentIdParamInput,
  type PaymentListQueryInput,
  type PaymentSummaryQueryInput,
  type UpdatePaymentInput,
} from '../contracts/v1/payment/index.js';
import { ShopRouteParam, type ShopRouteParamInput } from '../contracts/v1/shop/index.js';
import { PaymentService } from '../services/payment.service.js';
import { authGuard, requireRole } from '../middleware/auth.js';

/** Shop takings (« Caisse »): bookings paid on site and walk-in clients. */
export async function paymentController(app: FastifyInstance) {
  const service = new PaymentService(
    app.paymentRepo,
    app.shopRepo,
    app.bookingRepo,
    app.shopSettingsRepo,
    app.userRepo,
    app.serviceRepo,
    app.staffMemberRepo,
  );
  const ownerOnly = [authGuard, requireRole('PROPRIETAIRE')];

  app.get('/shops/:shopId/payments', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ShopRouteParam, querystring: PaymentListQuery, response: PaginatedPaymentsResponse },
      apiDocs: { errors: [401, 403, 404] },
    },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.send(await service.list(req.userId, shopId, req.query as PaymentListQueryInput));
  });

  app.get('/shops/:shopId/payments/summary', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ShopRouteParam, querystring: PaymentSummaryQuery, response: PaymentSummaryResponse },
      apiDocs: { summary: 'Totals over a period (by method, by professional)', errors: [400, 401, 403, 404] },
    },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.send(await service.summary(req.userId, shopId, req.query as PaymentSummaryQueryInput));
  });

  app.post('/shops/:shopId/payments', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: ShopRouteParam, body: CreatePaymentRequest, response: PaymentResponse },
      apiDocs: { successStatus: 201, errors: [400, 401, 403, 404, 409] },
    },
  }, async (req, reply) => {
    const { shopId } = req.params as ShopRouteParamInput;
    return reply.code(201).send(await service.create(req.userId, shopId, req.body as CreatePaymentInput));
  });

  app.get('/payments/:id', {
    onRequest: ownerOnly,
    config: { zodSchema: { params: PaymentIdParam, response: PaymentResponse }, apiDocs: { errors: [401, 403, 404] } },
  }, async (req, reply) => {
    const { id } = req.params as PaymentIdParamInput;
    return reply.send(await service.get(req.userId, id));
  });

  app.patch('/payments/:id', {
    onRequest: ownerOnly,
    config: {
      zodSchema: { params: PaymentIdParam, body: UpdatePaymentRequest, response: PaymentResponse },
      apiDocs: { errors: [400, 401, 403, 404] },
    },
  }, async (req, reply) => {
    const { id } = req.params as PaymentIdParamInput;
    return reply.send(await service.update(req.userId, id, req.body as UpdatePaymentInput));
  });

  app.delete('/payments/:id', {
    onRequest: ownerOnly,
    config: { zodSchema: { params: PaymentIdParam }, apiDocs: { successStatus: 204, errors: [401, 403, 404] } },
  }, async (req, reply) => {
    const { id } = req.params as PaymentIdParamInput;
    await service.delete(req.userId, id);
    return reply.code(204).send();
  });
}
