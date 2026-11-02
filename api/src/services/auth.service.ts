import { randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';
import { createElement } from 'react';
import type { IOtpRepo, IOwnerProfileRepo, IRoleRepo, IUserRefreshSessionRepo, IUserRepo, OtpPurpose, UserProfile } from '../repositories/interfaces.js';
import type { CreateUserInput, LoginInput } from '../contracts/v1/index.js';
import { getAccessTokenTtlSeconds, signToken } from '../middleware/auth.js';
import { generateOtpCode, generateToken, safeEqualHex, sha256 } from '../lib/crypto.js';
import { sendMail } from '../lib/mailer.js';
import { AppError } from '../lib/errors.js';
import { ForgotPasswordEmail } from '../functions/forgot-password-email.js';
import { OtpFormEmail } from '../functions/otp-form-email.js';
import { UserProfileMapper, type UserProfileView } from './user-profile.js';

/** Told apart from an account never activated: an activation code must not bring it back. */
const ACCOUNT_DEACTIVATED = 'Account deactivated';

export class AuthError extends AppError {}

const BCRYPT_ROUNDS = 10;
const OTP_TTL_MINUTES = 10;
const REFRESH_TTL_DAYS = Number(process.env.JWT_REFRESH_TTL_DAYS) > 0 ? Number(process.env.JWT_REFRESH_TTL_DAYS) : 30;

/**
 * Dev only: with DEV_OTP_CODE=123456 in .env, every OTP is that code, so the
 * flows can be tested without an email provider. Ignored in production.
 */
function nextOtpCode(): string {
  const fixed = process.env.DEV_OTP_CODE;
  if (!fixed || process.env.NODE_ENV === 'production') return generateOtpCode();
  if (!/^\d{6}$/.test(fixed)) {
    console.warn('[auth] DEV_OTP_CODE must be 6 digits — using a random code');
    return generateOtpCode();
  }
  return fixed;
}

/** Same answer whether the account exists or not (no account enumeration). */
const GENERIC_OTP_MESSAGE = 'If an account exists for this email, a code has been sent';

export interface AuthResult {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: UserProfileView;
}

/**
 * User authentication: signup + OTP activation, login, refresh-token rotation
 * (with reuse detection), logout, and password reset by OTP.
 *
 * Refresh tokens and OTP codes are random secrets: only their SHA-256 hash is
 * stored. Each login starts a session "family"; every refresh rotates the
 * token, and presenting an already-rotated token revokes the whole family.
 */
export class AuthService {
  private profiles: UserProfileMapper;

  constructor(
    private userRepo: IUserRepo,
    private otpRepo: IOtpRepo,
    private refreshSessionRepo: IUserRefreshSessionRepo,
    private roleRepo: IRoleRepo,
    private ownerProfileRepo: IOwnerProfileRepo,
  ) {
    this.profiles = new UserProfileMapper(roleRepo);
  }

  // ── Signup ──

  async signup(input: CreateUserInput): Promise<UserProfileView> {
    if (await this.userRepo.findByEmail(input.email)) {
      throw new AuthError('Email already in use', 409);
    }
    if (input.phone && await this.userRepo.findByPhone(input.phone)) {
      throw new AuthError('Phone number already in use', 409);
    }

    const role = await this.roleRepo.findByName(input.role);
    if (!role) throw new AuthError(`Role ${input.role} is not configured — run the role seed`, 500);

    const now = new Date();
    const user = await this.userRepo.create({
      id: randomUUID(),
      roleId: role.id,
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      phone: input.phone,
      passwordHash: await bcrypt.hash(input.password, BCRYPT_ROUNDS),
      isActive: false,
      deactivatedAt: null,
      avatarKey: null,
      city: input.city ?? null,
      createdAt: now,
      updatedAt: now,
    });

    // Owners get their onboarding profile (company, billing, steps) right away.
    if (input.role === 'PROPRIETAIRE') await this.ownerProfileRepo.create({ userId: user.id });

    await this.issueOtp(user, 'register');
    return this.profiles.toView(user);
  }

  // ── Login ──

  async login(input: LoginInput): Promise<AuthResult> {
    const user = await this.userRepo.findByEmail(input.email);
    // Same error for unknown email and wrong password.
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
      throw new AuthError('Invalid email or password', 401);
    }
    if (user.deactivatedAt) throw new AuthError(ACCOUNT_DEACTIVATED, 403);
    if (!user.isActive) {
      throw new AuthError('Account not activated — check your email for the activation code', 403);
    }
    return this.startSession(user);
  }

  // ── Refresh (rotation) ──

  async refresh(refreshToken: string): Promise<AuthResult> {
    const session = await this.refreshSessionRepo.findByTokenHash(sha256(refreshToken));
    if (!session) throw new AuthError('Invalid refresh token', 401);

    if (session.revokedAt) {
      // An already-rotated token is being replayed: assume theft, kill the family.
      await this.refreshSessionRepo.revokeFamily(session.familyId);
      throw new AuthError('Refresh token reuse detected — please log in again', 401);
    }
    if (session.expiresAt <= new Date()) throw new AuthError('Refresh token expired', 401);

    const user = await this.userRepo.findById(session.userId);
    if (!user || !user.isActive) {
      await this.refreshSessionRepo.revokeFamily(session.familyId);
      throw new AuthError('Account is not active', 401);
    }

    const rawToken = generateToken();
    const replacement = this.newSession(user.id, session.familyId, rawToken);
    const rotated = await this.refreshSessionRepo.rotate(session.id, replacement);
    if (!rotated) {
      // Lost a race with a concurrent refresh using the same token.
      await this.refreshSessionRepo.revokeFamily(session.familyId);
      throw new AuthError('Refresh token reuse detected — please log in again', 401);
    }
    return this.buildResult(user, replacement.id, rawToken);
  }

  // ── Logout ──

  async logout(refreshToken: string): Promise<void> {
    const session = await this.refreshSessionRepo.findByTokenHash(sha256(refreshToken));
    if (session) await this.refreshSessionRepo.revoke(session.id);
  }

  // ── OTP: activation ──

  async resendOtp(email: string, purpose: OtpPurpose): Promise<{ message: string }> {
    const user = await this.userRepo.findByEmail(email);
    if (user && !user.deactivatedAt && !(purpose === 'register' && user.isActive)) {
      await this.issueOtp(user, purpose);
    }
    return { message: GENERIC_OTP_MESSAGE };
  }

  async verifyOtp(email: string, code: string): Promise<{ user: UserProfileView }> {
    const user = await this.userRepo.findByEmail(email);
    if (!user) throw new AuthError('Invalid or expired code', 400);
    if (user.deactivatedAt) throw new AuthError(ACCOUNT_DEACTIVATED, 403);
    if (user.isActive) throw new AuthError('Account already activated', 409);

    await this.consumeOtp(user.id, 'register', code);
    const activated = await this.userRepo.update(user.id, { isActive: true });
    if (!activated) throw new AuthError('Activation failed', 500);
    return { user: await this.profiles.toView(activated) };
  }

  // ── OTP: password reset ──

  async forgotPassword(email: string): Promise<{ message: string }> {
    const user = await this.userRepo.findByEmail(email);
    if (user && !user.deactivatedAt) await this.issueOtp(user, 'forgot_password');
    return { message: GENERIC_OTP_MESSAGE };
  }

  async resetPassword(email: string, code: string, newPassword: string): Promise<{ message: string }> {
    const user = await this.userRepo.findByEmail(email);
    if (!user) throw new AuthError('Invalid or expired code', 400);

    await this.consumeOtp(user.id, 'forgot_password', code);
    await this.userRepo.updatePassword(user.id, await bcrypt.hash(newPassword, BCRYPT_ROUNDS));
    // Log out every device.
    await this.refreshSessionRepo.revokeAllForUser(user.id);
    return { message: 'Password updated' };
  }

  // ── Internals ──

  private async issueOtp(user: UserProfile, purpose: OtpPurpose): Promise<void> {
    await this.otpRepo.invalidateAll(user.id, purpose);

    const code = nextOtpCode();
    await this.otpRepo.create({
      id: randomUUID(),
      userId: user.id,
      code: sha256(code),
      purpose,
      expiresAt: new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000),
      used: false,
      createdAt: new Date(),
    });

    const props = { firstName: user.firstName, code, expiresInMinutes: OTP_TTL_MINUTES };
    await sendMail(purpose === 'register'
      ? { to: user.email, subject: 'Activez votre compte', react: createElement(OtpFormEmail, props) }
      : { to: user.email, subject: 'Réinitialisez votre mot de passe', react: createElement(ForgotPasswordEmail, props) });
  }

  /** Check `code` against the latest unused OTP and mark it used. */
  private async consumeOtp(userId: string, purpose: OtpPurpose, code: string): Promise<void> {
    const otps = await this.otpRepo.findByUserIdAndPurpose(userId, purpose);
    const latest = otps.find((otp) => !otp.used);
    if (!latest || latest.expiresAt <= new Date() || !safeEqualHex(latest.code, sha256(code))) {
      throw new AuthError('Invalid or expired code', 400);
    }
    await this.otpRepo.update(latest.id, { used: true });
  }

  private newSession(userId: string, familyId: string, rawToken: string) {
    return {
      id: randomUUID(),
      userId,
      familyId,
      tokenHash: sha256(rawToken),
      expiresAt: new Date(Date.now() + REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000),
      revokedAt: null,
      replacedBySessionId: null,
      createdAt: new Date(),
    };
  }

  private async startSession(user: UserProfile): Promise<AuthResult> {
    const rawToken = generateToken();
    const session = await this.refreshSessionRepo.create(this.newSession(user.id, randomUUID(), rawToken));
    return this.buildResult(user, session.id, rawToken);
  }

  private async buildResult(user: UserProfile, sessionId: string, refreshToken: string): Promise<AuthResult> {
    return {
      accessToken: signToken({ sub: user.id, sessionId, tokenType: 'access' }),
      refreshToken,
      expiresIn: getAccessTokenTtlSeconds(),
      user: await this.profiles.toView(user),
    };
  }
}
