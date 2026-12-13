import type { FastifyInstance } from 'fastify';
import {
  ActivateAdminRequest,
  CheckAdminLinkRequest,
  AdminAuthResponse,
  AdminIdParam,
  AdminLoginRequest,
  AdminResponse,
  AdminTwoFactorSetupResponse,
  ChangeAdminPasswordRequest,
  CreateAdminRequest,
  CreatedAdminResponse,
  DisableAdminTwoFactorRequest,
  EnableAdminTwoFactorRequest,
  ForgotAdminPasswordRequest,
  PaginatedAdminsResponse,
  PaginationQuery,
  ResetAdminPasswordRequest,
  UpdateAdminProfileRequest,
  UpdateAdminRequest,
  type ActivateAdminInput,
  type CheckAdminLinkInput,
  type AdminIdParamInput,
  type AdminLoginInput,
  type ChangeAdminPasswordInput,
  type CreateAdminInput,
  type DisableAdminTwoFactorInput,
  type EnableAdminTwoFactorInput,
  type ForgotAdminPasswordInput,
  type PaginationQueryInput,
  type ResetAdminPasswordInput,
  type UpdateAdminInput,
  type UpdateAdminProfileInput,
} from '../contracts/v1/admin/index.js';
import {
  AvatarResponse,
  AvatarUploadUrlRequest,
  AvatarUploadUrlResponse,
  SetAvatarRequest,
  type AvatarUploadUrlInput,
  type SetAvatarInput,
} from '../contracts/v1/avatar/index.js';
import { AdminService } from '../services/admin.service.js';
import { AvatarService } from '../services/avatar.service.js';
import { adminAuthGuard, superAdminGuard } from '../middleware/admin-auth.js';
import { storageGuard } from './shared.js';

/**
 * Admin identity: public /admin/auth/* (login, activation, password reset),
 * self-service /admin/me/*, and admin management /admin/admins (super_admin).
 */
export async function adminController(app: FastifyInstance) {
  const service = new AdminService(app.adminRepo, app.adminTokenRepo, app.adminSessionRepo, app.auditLogRepo);
  const avatars = new AvatarService(app.adminRepo, 'admin');
  const superAdminOnly = [adminAuthGuard, superAdminGuard];

  // ── Auth (public) ──

  app.post('/admin/auth/login', {
    config: { zodSchema:
       { body: AdminLoginRequest, response: AdminAuthResponse }, apiDocs: { errors: [400, 401] } },
  }, async (req, reply) => {
    return reply.send(await service.login(req.body as AdminLoginInput, {
      device: req.headers['user-agent'] ?? '',
      ip: req.ip,
    }));
  });

  app.post('/admin/auth/activate', {
    config: { zodSchema: { body: ActivateAdminRequest }, apiDocs: { errors: [400] } },
  }, async (req, reply) => {
    return reply.send(await service.activate(req.body as ActivateAdminInput));
  });

  app.post('/admin/auth/check-link', {
    config: { zodSchema: { body: CheckAdminLinkRequest }, apiDocs: { errors: [400] } },
  }, async (req, reply) => {
    const { token, purpose } = req.body as CheckAdminLinkInput;
    return reply.send(await service.checkLink(token, purpose));
  });

  app.post('/admin/auth/forgot-password', {
    config: { zodSchema: { body: ForgotAdminPasswordRequest } },
  }, async (req, reply) => {
    const { email } = req.body as ForgotAdminPasswordInput;
    return reply.send(await service.forgotPassword(email));
  });

  app.post('/admin/auth/reset-password', {
    config: { zodSchema: { body: ResetAdminPasswordRequest }, apiDocs: { errors: [400] } },
  }, async (req, reply) => {
    return reply.send(await service.resetPassword(req.body as ResetAdminPasswordInput));
  });

  // ── Own profile ──

  app.get('/admin/me', {
    onRequest: [adminAuthGuard],
    config: { zodSchema: { response: AdminResponse }, apiDocs: { errors: [401] } },
  }, async (req, reply) => {
    return reply.send(await service.getMe(req.adminId));
  });

  app.patch('/admin/me', {
    onRequest: [adminAuthGuard],
    config: { zodSchema: { body: UpdateAdminProfileRequest, response: AdminResponse }, apiDocs: { errors: [400, 401, 409] } },
  }, async (req, reply) => {
    return reply.send(await service.updateProfile(req.adminId, req.body as UpdateAdminProfileInput));
  });

  app.patch('/admin/me/password', {
    onRequest: [adminAuthGuard],
    config: { zodSchema: { body: ChangeAdminPasswordRequest }, apiDocs: { errors: [400, 401] } },
  }, async (req, reply) => {
    await service.changePassword(req.adminId, req.body as ChangeAdminPasswordInput);
    return reply.send({ message: 'Password updated' });
  });

  // ── Two-factor (TOTP) ──

  app.post('/admin/me/2fa/setup', {
    onRequest: [adminAuthGuard],
    config: {
      zodSchema: { response: AdminTwoFactorSetupResponse },
      apiDocs: { summary: 'New TOTP secret to scan (not enabled until confirmed)', errors: [401, 409] },
    },
  }, async (req, reply) => {
    return reply.send(await service.setupTwoFactor(req.adminId));
  });

  app.post('/admin/me/2fa/enable', {
    onRequest: [adminAuthGuard],
    config: {
      zodSchema: { body: EnableAdminTwoFactorRequest, response: AdminResponse },
      apiDocs: { summary: 'Confirm the secret with a first code', errors: [400, 401, 409] },
    },
  }, async (req, reply) => {
    return reply.send(await service.enableTwoFactor(req.adminId, req.body as EnableAdminTwoFactorInput));
  });

  app.post('/admin/me/2fa/disable', {
    onRequest: [adminAuthGuard],
    config: {
      zodSchema: { body: DisableAdminTwoFactorRequest, response: AdminResponse },
      apiDocs: { errors: [400, 401] },
    },
  }, async (req, reply) => {
    return reply.send(await service.disableTwoFactor(req.adminId, req.body as DisableAdminTwoFactorInput));
  });

  app.post('/admin/me/avatar/upload-url', {
    onRequest: [storageGuard, adminAuthGuard],
    config: {
      zodSchema: { body: AvatarUploadUrlRequest, response: AvatarUploadUrlResponse },
      apiDocs: { successStatus: 201, errors: [400, 401, 503] },
    },
  }, async (req, reply) => {
    return reply.code(201).send(await avatars.createUploadUrl(req.adminId, req.body as AvatarUploadUrlInput));
  });

  app.put('/admin/me/avatar', {
    onRequest: [storageGuard, adminAuthGuard],
    config: { zodSchema: { body: SetAvatarRequest, response: AvatarResponse }, apiDocs: { errors: [400, 401, 503] } },
  }, async (req, reply) => {
    return reply.send(await avatars.setAvatar(req.adminId, req.body as SetAvatarInput));
  });

  app.delete('/admin/me/avatar', {
    onRequest: [storageGuard, adminAuthGuard],
    config: { apiDocs: { successStatus: 204, errors: [401, 503] } },
  }, async (req, reply) => {
    await avatars.removeAvatar(req.adminId);
    return reply.code(204).send();
  });

  // ── Admin management (super_admin) ──

  app.get('/admin/admins', {
    onRequest: superAdminOnly,
    config: { zodSchema: { querystring: PaginationQuery, response: PaginatedAdminsResponse }, apiDocs: { errors: [401, 403] } },
  }, async (req, reply) => {
    return reply.send(await service.list(req.query as PaginationQueryInput));
  });

  app.post('/admin/admins', {
    onRequest: superAdminOnly,
    config: {
      zodSchema: { body: CreateAdminRequest, response: CreatedAdminResponse },
      apiDocs: { successStatus: 201, summary: 'Invite an admin (activation link sent by email and returned to the super admin)', errors: [400, 401, 403, 409] },
    },
  }, async (req, reply) => {
    return reply.code(201).send(await service.create(req.adminId, req.body as CreateAdminInput));
  });

  app.get('/admin/admins/:id', {
    onRequest: superAdminOnly,
    config: { zodSchema: { params: AdminIdParam, response: AdminResponse }, apiDocs: { errors: [401, 403, 404] } },
  }, async (req, reply) => {
    const { id } = req.params as AdminIdParamInput;
    return reply.send(await service.get(id));
  });

  app.patch('/admin/admins/:id', {
    onRequest: superAdminOnly,
    config: {
      zodSchema: { params: AdminIdParam, body: UpdateAdminRequest, response: AdminResponse },
      apiDocs: { errors: [400, 401, 403, 404, 409] },
    },
  }, async (req, reply) => {
    const { id } = req.params as AdminIdParamInput;
    return reply.send(await service.update(req.adminId, id, req.body as UpdateAdminInput));
  });

  app.delete('/admin/admins/:id', {
    onRequest: superAdminOnly,
    config: { zodSchema: { params: AdminIdParam }, apiDocs: { successStatus: 204, errors: [400, 401, 403, 404, 409] } },
  }, async (req, reply) => {
    const { id } = req.params as AdminIdParamInput;
    await service.delete(req.adminId, id);
    return reply.code(204).send();
  });
}
