import { randomBytes, randomUUID } from 'node:crypto';
import { createElement } from 'react';
import type { AdminEntity, AdminTokenPurpose, IAdminRepo, IAdminSessionRepo, IAdminTokenRepo, PaginatedResult, IAuditLogRepo } from '../repositories/interfaces.js';
import type {
  ActivateAdminInput,
  AdminLoginInput,
  ChangeAdminPasswordInput,
  CreateAdminInput,
  DisableAdminTwoFactorInput,
  EnableAdminTwoFactorInput,
  PaginationQueryInput,
  ResetAdminPasswordInput,
  UpdateAdminInput,
  UpdateAdminProfileInput,
} from '../contracts/v1/admin/index.js';
import { generateToken, hashPassword, hashToken, signAdminToken, verifyPassword } from '../middleware/admin-auth.js';
import { AppError } from '../lib/errors.js';
import { sendMail } from '../lib/mailer.js';
import { AdminActivationEmail } from '../functions/admin-activation-email.js';
import { AdminResetPasswordEmail } from '../functions/admin-reset-password.js';
import { generateTotpSecret, totpUri, verifyTotp } from '../lib/totp.js';
import { resolveObjectUrl } from '../storage/index.js';

import { recordAudit } from './audit-log.service.js';

export class AdminError extends AppError {}

const ACTIVATION_TTL_HOURS = 72;
const RESET_TTL_HOURS = 1;
const ADMIN_APP_URL = process.env.ADMIN_APP_URL || 'http://localhost:5173';
/** Same lifetime as the admin JWT (signAdminToken). */
const SESSION_TTL_HOURS = 24;
const TOTP_ISSUER = process.env.TOTP_ISSUER || 'Sérénité RDV';

/** Where a login comes from, shown in « Sessions ouvertes ». */
export interface LoginContext {
  device: string;
  ip: string;
}

/** Admin as sent over the wire (AdminResponse strips passwordHash/avatarKey). */
export type AdminView = AdminEntity & { avatarUrl: string | null };

export const toAdminView = (admin: AdminEntity): AdminView => ({
  ...admin,
  avatarUrl: resolveObjectUrl(admin.avatarKey),
});

/**
 * Admin accounts. Admins are invited (no password at creation): they receive
 * an activation link and set their own password. Guards prevent locking the
 * platform out (there must always be one active super_admin). Each login opens
 * an admin session (hash of the JWT), optionally behind a TOTP code (2FA).
 */
export class AdminService {
  constructor(
    private repo: IAdminRepo,
    private tokenRepo: IAdminTokenRepo,
    private sessionRepo: IAdminSessionRepo,
    private auditLogRepo: IAuditLogRepo,
  ) {}

  // ── Auth ──

  async login(input: AdminLoginInput, context: LoginContext): Promise<{ token: string; admin: AdminView }> {
    const admin = await this.repo.findByEmail(input.email);
    if (!admin || !(await verifyPassword(input.password, admin.passwordHash))) {
      throw new AdminError('Invalid email or password', 401);
    }
    if (!admin.isActive) throw new AdminError('Your admin account is not active', 401);
    if (admin.twoFactorEnabled) {
      if (!input.totpCode) throw new AdminError('Two-factor code required', 401);
      if (!admin.twoFactorSecret || !verifyTotp(admin.twoFactorSecret, input.totpCode)) {
        throw new AdminError('Invalid two-factor code', 401);
      }
    }

    const token = signAdminToken({
      sub: admin.id,
      name: `${admin.firstName} ${admin.lastName}`,
      email: admin.email,
      role: admin.role,
    });
    await this.sessionRepo.create({
      adminId: admin.id,
      tokenHash: hashToken(token),
      device: context.device.slice(0, 255) || 'Unknown device',
      ip: context.ip,
      expiresAt: new Date(Date.now() + SESSION_TTL_HOURS * 60 * 60 * 1000),
    });
    return { token, admin: toAdminView(admin) };
  }

  async activate(input: ActivateAdminInput): Promise<{ message: string }> {
    const admin = await this.consumeToken(input.token, 'activation');
    // Already activated (e.g. with another link): no second password through an invitation.
    if (admin.isActive) throw new AdminError('Invalid or expired link', 400);
    await this.repo.update(admin.id, { passwordHash: await hashPassword(input.password), isActive: true });
    // Any other activation link sent to this admin is dead from now on.
    await this.tokenRepo.invalidateAll(admin.id, 'activation');
    return { message: 'Account activated — you can now log in' };
  }

  /** Throws 400 when the link was already used (account activated), replaced or expired. */
  async checkLink(rawToken: string, purpose: AdminTokenPurpose): Promise<{ valid: true; email: string }> {
    const token = await this.tokenRepo.findValidByHash(hashToken(rawToken), purpose);
    if (!token) throw new AdminError('Invalid or expired link', 400);
    const admin = await this.requireAdmin(token.adminId);
    if (purpose === 'activation' && admin.isActive) throw new AdminError('Invalid or expired link', 400);
    return { valid: true, email: admin.email };
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    const admin = await this.repo.findByEmail(email);
    if (admin?.isActive) await this.issueToken(admin, 'password_reset');
    return { message: 'If an admin account exists for this email, a reset link has been sent' };
  }

  async resetPassword(input: ResetAdminPasswordInput): Promise<{ message: string }> {
    const admin = await this.consumeToken(input.token, 'password_reset');
    await this.repo.update(admin.id, { passwordHash: await hashPassword(input.newPassword) });
    return { message: 'Password updated' };
  }

  // ── Own profile ──

  async getMe(adminId: string): Promise<AdminView> {
    return toAdminView(await this.requireAdmin(adminId));
  }

  async updateProfile(adminId: string, input: UpdateAdminProfileInput): Promise<AdminView> {
    const admin = await this.requireAdmin(adminId);
    await this.assertUnique(input, admin);
    const updated = await this.repo.update(adminId, input);
    if (!updated) throw new AdminError('Admin not found', 404);
    return toAdminView(updated);
  }

  async changePassword(adminId: string, input: ChangeAdminPasswordInput): Promise<void> {
    const admin = await this.requireAdmin(adminId);
    if (!(await verifyPassword(input.currentPassword, admin.passwordHash))) {
      throw new AdminError('Incorrect current password', 401);
    }
    await this.repo.update(adminId, { passwordHash: await hashPassword(input.newPassword) });
  }

  // ── Two-factor (TOTP) ──

  /** New secret to scan; 2FA stays off until a first code is confirmed. */
  async setupTwoFactor(adminId: string): Promise<{ secret: string; otpauthUrl: string }> {
    const admin = await this.requireAdmin(adminId);
    if (admin.twoFactorEnabled) throw new AdminError('Two-factor authentication is already enabled', 409);

    const secret = generateTotpSecret();
    await this.repo.update(adminId, { twoFactorSecret: secret });
    return { secret, otpauthUrl: totpUri(secret, admin.email, TOTP_ISSUER) };
  }

  async enableTwoFactor(adminId: string, input: EnableAdminTwoFactorInput): Promise<AdminView> {
    const admin = await this.requireAdmin(adminId);
    if (admin.twoFactorEnabled) throw new AdminError('Two-factor authentication is already enabled', 409);
    if (!admin.twoFactorSecret) throw new AdminError('Start the two-factor setup first', 409);
    if (!verifyTotp(admin.twoFactorSecret, input.code)) throw new AdminError('Invalid two-factor code', 400);

    const updated = await this.repo.update(adminId, { twoFactorEnabled: true });
    if (!updated) throw new AdminError('Admin not found', 404);
    return toAdminView(updated);
  }

  async disableTwoFactor(adminId: string, input: DisableAdminTwoFactorInput): Promise<AdminView> {
    const admin = await this.requireAdmin(adminId);
    if (!(await verifyPassword(input.password, admin.passwordHash))) {
      throw new AdminError('Incorrect password', 401);
    }
    if (!admin.twoFactorEnabled) return toAdminView(admin);
    if (!admin.twoFactorSecret || !verifyTotp(admin.twoFactorSecret, input.code)) {
      throw new AdminError('Invalid two-factor code', 400);
    }

    const updated = await this.repo.update(adminId, { twoFactorEnabled: false, twoFactorSecret: null });
    if (!updated) throw new AdminError('Admin not found', 404);
    return toAdminView(updated);
  }

  // ── Admin management (super_admin) ──

  async list(query: PaginationQueryInput): Promise<PaginatedResult<AdminView>> {
    const result = await this.repo.findAll(query);
    return { ...result, data: result.data.map(toAdminView) };
  }

  async get(id: string): Promise<AdminView> {
    return toAdminView(await this.requireAdmin(id));
  }

  /**
   * The activation token and link are returned to the inviting super admin, who can pass the
   * link on when the email can't be delivered. (A super admin can already set any admin's password.)
   */
  async create(actorId: string, input: CreateAdminInput): Promise<AdminView & { activationToken?: string; activationLink?: string }> {
    await this.assertUnique(input);

    const now = new Date();
    const admin = await this.repo.create({
      id: randomUUID(),
      email: input.email,
      phoneNumber: input.phoneNumber ?? null,
      // Unusable until the invitee sets a password via the activation link.
      passwordHash: await hashPassword(randomBytes(32).toString('hex')),
      firstName: input.firstName,
      lastName: input.lastName,
      role: input.role,
      isActive: false,
      avatarKey: null,
      twoFactorEnabled: false,
      twoFactorSecret: null,
      createdAt: now,
      updatedAt: now,
    });
    const { raw, link } = await this.issueToken(admin, 'activation');
    await recordAudit(this.auditLogRepo, actorId, {
      action: 'admin.invite',
      targetType: 'admin',
      targetId: admin.id,
      details: { name: `${admin.firstName} ${admin.lastName}`, role: admin.role },
    });
    return { ...toAdminView(admin), activationToken: raw, activationLink: link };
  }

  async update(actorId: string, id: string, input: UpdateAdminInput): Promise<AdminView> {
    const admin = await this.requireAdmin(id);
    await this.assertUnique(input, admin);

    if (id === actorId && (input.isActive === false || (input.role && input.role !== admin.role))) {
      throw new AdminError('You cannot deactivate yourself or change your own role', 400);
    }
    const losesSuperAdmin = admin.role === 'super_admin' && admin.isActive
      && (input.isActive === false || (input.role !== undefined && input.role !== 'super_admin'));
    if (losesSuperAdmin) await this.assertAnotherSuperAdmin(id);

    const { password, ...rest } = input;
    const updated = await this.repo.update(id, {
      ...rest,
      ...(password ? { passwordHash: await hashPassword(password) } : {}),
    });
    if (!updated) throw new AdminError('Admin not found', 404);
    // A deactivated admin is logged out everywhere.
    if (input.isActive === false) await this.sessionRepo.revokeAllExcept(id, null);
    await recordAudit(this.auditLogRepo, actorId, {
      action: 'admin.update',
      targetType: 'admin',
      targetId: id,
      details: {
        name: `${updated.firstName} ${updated.lastName}`,
        ...(input.role ? { role: input.role } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      },
    });
    return toAdminView(updated);
  }

  async delete(actorId: string, id: string): Promise<void> {
    if (id === actorId) throw new AdminError('You cannot delete your own account', 400);
    const admin = await this.requireAdmin(id);
    if (admin.role === 'super_admin' && admin.isActive) await this.assertAnotherSuperAdmin(id);
    await this.repo.delete(id);
    await recordAudit(this.auditLogRepo, actorId, {
      action: 'admin.delete',
      targetType: 'admin',
      targetId: id,
      details: { name: `${admin.firstName} ${admin.lastName}` },
    });
  }

  // ── Internals ──

  private async requireAdmin(id: string): Promise<AdminEntity> {
    const admin = await this.repo.findById(id);
    if (!admin) throw new AdminError('Admin not found', 404);
    return admin;
  }

  private async assertUnique(input: { email?: string | undefined; phoneNumber?: string | undefined }, current?: AdminEntity): Promise<void> {
    if (input.email && input.email !== current?.email && await this.repo.findByEmail(input.email)) {
      throw new AdminError('Email already in use', 409);
    }
    if (input.phoneNumber && input.phoneNumber !== current?.phoneNumber && await this.repo.findByPhone(input.phoneNumber)) {
      throw new AdminError('Phone number already in use', 409);
    }
  }

  private async assertAnotherSuperAdmin(excludeId: string): Promise<void> {
    if ((await this.repo.countActiveSuperAdmins(excludeId)) === 0) {
      throw new AdminError('There must always be at least one active super admin', 409);
    }
  }

  private async issueToken(admin: AdminEntity, purpose: AdminTokenPurpose): Promise<{ raw: string; link: string }> {
    await this.tokenRepo.invalidateAll(admin.id, purpose);

    const { raw, hash } = generateToken();
    const ttlHours = purpose === 'activation' ? ACTIVATION_TTL_HOURS : RESET_TTL_HOURS;
    await this.tokenRepo.create({
      id: randomUUID(),
      adminId: admin.id,
      tokenHash: hash,
      purpose,
      expiresAt: new Date(Date.now() + ttlHours * 60 * 60 * 1000),
      usedAt: null,
      createdAt: new Date(),
    });

    const path = purpose === 'activation' ? 'activate' : 'reset-password';
    const link = `${ADMIN_APP_URL}/${path}?token=${encodeURIComponent(raw)}`;
    const props = { firstName: admin.firstName, link, expiresInHours: ttlHours };
    await sendMail(purpose === 'activation'
      ? { to: admin.email, subject: 'Votre accès à la console administrateur', react: createElement(AdminActivationEmail, props) }
      : { to: admin.email, subject: 'Réinitialisez votre mot de passe administrateur', react: createElement(AdminResetPasswordEmail, props) });
    return { raw, link };
  }

  private async consumeToken(rawToken: string, purpose: AdminTokenPurpose): Promise<AdminEntity> {
    const token = await this.tokenRepo.findValidByHash(hashToken(rawToken), purpose);
    if (!token) throw new AdminError('Invalid or expired link', 400);
    await this.tokenRepo.markUsed(token.id);
    return this.requireAdmin(token.adminId);
  }
}
