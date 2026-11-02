import type { FastifyInstance } from 'fastify';
import {
  BookingIdParam,
  BookingListQuery,
  BookingResponse,
  CreateBookingRequest,
  PaginatedBookingsResponse,
  RescheduleBookingRequest,
  UpdateBookingStatusRequest,
  type BookingIdParamInput,
  type BookingListQueryInput,
  type CreateBookingInput,
  type RescheduleBookingInput,
  type UpdateBookingStatusInput,
} from '../contracts/v1/booking/index.js';
import { AvailabilityService } from '../services/availability.service.js';
import { BookingService } from '../services/booking.service.js';
import { NotificationService } from '../services/notification.service.js';
import { authGuard, requireRole } from '../middleware/auth.js';

/** Bookings — made by customers, handled by shop owners. */
export async function bookingController(app: FastifyInstance) {
  const availability = new AvailabilityService(
    app.availabilityRepo,
    app.shopRepo,
    app.serviceRepo,
    app.bookingRepo,
    app.staffMemberRepo,
    app.shopClosureRepo,
    app.shopSettingsRepo,
  );
  const notifications = new NotificationService(app.notificationRepo, {
    users: app.userRepo,
    preferences: app.notificationPreferenceRepo,
  });
  const service = new BookingService(
    app.bookingRepo,
    app.serviceRepo,
    app.shopRepo,
    availability,
    notifications,
    app.shopSettingsRepo,
    app.staffMemberRepo,
    app.serviceStaffRepo,
    app.slotAlertRepo,
  );

  app.post('/bookings', {
    onRequest: [authGuard],
    config: {
      zodSchema: { body: CreateBookingRequest, response: BookingResponse },
      apiDocs: { successStatus: 201, errors: [400, 401, 404, 409] },
    },
  }, async (req, reply) => {
    return reply.code(201).send(await service.create(req.userId, req.body as CreateBookingInput));
  });

  /** Bookings I made (customer). */
  app.get('/me/bookings', {
    onRequest: [authGuard],
    config: { zodSchema: { querystring: BookingListQuery, response: PaginatedBookingsResponse }, apiDocs: { errors: [401] } },
  }, async (req, reply) => {
    return reply.send(await service.listMine(req.userId, req.query as BookingListQueryInput));
  });

  /** Bookings received by my shops (owner). */
  app.get('/owner/bookings', {
    onRequest: [authGuard, requireRole('PROPRIETAIRE')],
    config: { zodSchema: { querystring: BookingListQuery, response: PaginatedBookingsResponse }, apiDocs: { errors: [401, 403] } },
  }, async (req, reply) => {
    return reply.send(await service.listForOwner(req.userId, req.query as BookingListQueryInput));
  });

  app.get('/bookings/:id', {
    onRequest: [authGuard],
    config: { zodSchema: { params: BookingIdParam, response: BookingResponse }, apiDocs: { errors: [401, 404] } },
  }, async (req, reply) => {
    const { id } = req.params as BookingIdParamInput;
    return reply.send(await service.get(req.userId, id));
  });

  app.patch('/bookings/:id/status', {
    onRequest: [authGuard],
    config: {
      zodSchema: { params: BookingIdParam, body: UpdateBookingStatusRequest, response: BookingResponse },
      apiDocs: { errors: [400, 401, 404, 409] },
    },
  }, async (req, reply) => {
    const { id } = req.params as BookingIdParamInput;
    return reply.send(await service.updateStatus(req.userId, id, req.body as UpdateBookingStatusInput));
  });

  app.patch('/bookings/:id/reschedule', {
    onRequest: [authGuard],
    config: {
      zodSchema: { params: BookingIdParam, body: RescheduleBookingRequest, response: BookingResponse },
      apiDocs: { summary: 'Move a booking (customer or owner)', errors: [400, 401, 404, 409] },
    },
  }, async (req, reply) => {
    const { id } = req.params as BookingIdParamInput;
    return reply.send(await service.reschedule(req.userId, id, req.body as RescheduleBookingInput));
  });

  /** « Confirmer ma présence » from the day-before reminder (customer). */
  app.post('/bookings/:id/confirm-presence', {
    onRequest: [authGuard],
    config: { zodSchema: { params: BookingIdParam, response: BookingResponse }, apiDocs: { errors: [401, 404, 409] } },
  }, async (req, reply) => {
    const { id } = req.params as BookingIdParamInput;
    return reply.send(await service.confirmPresence(req.userId, id));
  });
}
