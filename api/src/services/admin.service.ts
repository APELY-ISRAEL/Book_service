import { randomBytes, randomUUID } from 'node:crypto';
import type { AdminEntity, AdminTokenPurpose, IAdminRepo, IAdminTokenRepo, PaginatedResult } from '../repositories/interfaces.js';
import type {
  ActivateAdminInput,
  AdminLoginInput,
  ChangeAdminPasswordInput,
  CreateAdminInput,
  PaginationQueryInput,
  ResetAdminPasswordInput,
  UpdateAdminInput,
  UpdateAdminProfileInput,
} from '../contracts/v1/admin/index.js';
import { generateToken, hashPassword, hashToken, signAdminToken, verifyPassword } from '../middleware/admin-auth.js';
import { AppError } from '../lib/errors.js';
import { sendMail } from '../lib/mailer.js';
import { resolveObjectUrl } from '../storage/index.js';

export class AdminError extends AppError {}

const ACTIVATION_TTL_HOURS = 72;
const RESET_TTL_HOURS = 1;
const ADMIN_APP_URL = process.env.ADMIN_APP_URL ?? 'http://localhost:5173';

/** Admin as sent over the wire (AdminResponse strips passwordHash/avatarKey). */
export type AdminView = AdminEntity & { avatarUrl: string | null };

export const toAdminView = (admin: AdminEntity): AdminView => ({
  ...admin,
  avatarUrl: resolveObjectUrl(admin.avatarKey),
});

/**
 * Admin accounts. Admins are invited (no password at creation): they receive
 * an activation link and set their own password. Guards prevent locking the
 * platform out (there must always be one active super_admin).
 */
export class AdminService {
  constructor(private repo: IAdminRepo, private tokenRepo: IAdminTokenRepo) {}

  // ── Auth ──

  async login(input: AdminLoginInput): Promise<{ token: string; admin: AdminView }> {
    const admin = await this.repo.findByEmail(input.email);
    if (!admin || !(await verifyPassword(input.password, admin.passwordHash))) {
      throw new AdminError('Invalid email or password', 401);
    }
    if (!admin.isActive) throw new AdminError('Your admin account is not active', 401);

    const token = signAdminToken({
      sub: admin.id,
      name: `${admin.firstName} ${admin.lastName}`,
      email: admin.email,
      role: admin.role,
    });
    return { token, admin: toAdminView(admin) };
  }

  async activate(input: ActivateAdminInput): Promise<{ message: string }> {
    const admin = await this.consumeToken(input.token, 'activation');
    await this.repo.update(admin.id, { passwordHash: await hashPassword(input.password), isActive: true });
    return { message: 'Account activated — you can now log in' };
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

  // ── Admin management (super_admin) ──

  async list(query: PaginationQueryInput): Promise<PaginatedResult<AdminView>> {
    const result = await this.repo.findAll(query);
    return { ...result, data: result.data.map(toAdminView) };
  }

  async get(id: string): Promise<AdminView> {
    return toAdminView(await this.requireAdmin(id));
  }

  async create(input: CreateAdminInput): Promise<AdminView> {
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
      createdAt: now,
      updatedAt: now,
    });
    await this.issueToken(admin, 'activation');
    return toAdminView(admin);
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
    return toAdminView(updated);
  }

  async delete(actorId: string, id: string): Promise<void> {
    if (id === actorId) throw new AdminError('You cannot delete your own account', 400);
    const admin = await this.requireAdmin(id);
    if (admin.role === 'super_admin' && admin.isActive) await this.assertAnotherSuperAdmin(id);
    await this.repo.delete(id);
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

  private async issueToken(admin: AdminEntity, purpose: AdminTokenPurpose): Promise<void> {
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
    await sendMail({
      to: admin.email,
      subject: purpose === 'activation' ? 'Your admin account invitation' : 'Reset your admin password',
      text: `Hello ${admin.firstName},\n\n${ADMIN_APP_URL}/${path}?token=${encodeURIComponent(raw)}\n\nThis link expires in ${ttlHours} hour(s).`,
    });
  }

  private async consumeToken(rawToken: string, purpose: AdminTokenPurpose): Promise<AdminEntity> {
    const token = await this.tokenRepo.findValidByHash(hashToken(rawToken), purpose);
    if (!token) throw new AdminError('Invalid or expired link', 400);
    await this.tokenRepo.markUsed(token.id);
    return this.requireAdmin(token.adminId);
  }
}
