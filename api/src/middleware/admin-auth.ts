import type { FastifyRequest, FastifyReply } from 'fastify';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { randomBytes, randomUUID, createHash } from 'node:crypto';
import type { AdminRole } from '../contracts/v1/admin/index.js';

const DEVELOPMENT_ADMIN_JWT_SECRET = 'i-booking-admin-secret-change-in-production';
const ADMIN_JWT_ISSUER = 'i-booking-admin';
const ADMIN_JWT_AUDIENCE = 'i-booking-api';
// TODO: 12 rounds causes ~1.8s latency on hash endpoints. Consider lowering to 10 or switching to argon2.
const BCRYPT_ROUNDS = 12;

export interface AdminJwtPayload {
  sub: string;
  name: string;
  email: string;
  role: AdminRole;
  iss: 'i-booking-admin';
}

export function assertAdminAuthConfig(): void {
  getAdminJwtSecret();
}

/** Don't write `last_seen_at` on every request: once a minute is enough for « Sessions ouvertes ». */
const SESSION_TOUCH_INTERVAL_MS = 60 * 1000;

declare module 'fastify' {
  interface FastifyRequest {
    /** Set by `adminAuthGuard`: the admin_sessions row of this token. */
    adminSessionId: string;
    adminId: string;
    adminName: string;
    adminEmail: string;
    adminRole: AdminRole;
  }
}

export function signAdminToken(payload: Omit<AdminJwtPayload, 'iss'>): string {
  return jwt.sign({ ...payload, iss: ADMIN_JWT_ISSUER }, getAdminJwtSecret(), {
    algorithm: 'HS256',
    audience: ADMIN_JWT_AUDIENCE,
    expiresIn: '24h',
    // Unique per login: two logins in the same second would otherwise sign the
    // same token, and admin_sessions stores one row per token hash.
    jwtid: randomUUID(),
  });
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Generate a single-use token: returns the raw token (emailed to the admin)
 * and its SHA-256 hash (persisted in admin_tokens).
 */
export function generateToken(): { raw: string; hash: string } {
  const raw = randomBytes(32).toString('base64url');
  return { raw, hash: hashToken(raw) };
}

/** Hash a raw token for comparison against the stored hash. */
export function hashToken(raw: string): string {
  return createHash('sha256').update(raw).digest('hex');
}

export async function adminAuthGuard(request: FastifyRequest, reply: FastifyReply) {
  const header = request.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return reply.code(401).send({ error: 'Missing or invalid authorization header' });
  }

  const token = header.slice(7);
  let decoded: AdminJwtPayload;
  try {
    decoded = jwt.verify(token, getAdminJwtSecret(), {
      algorithms: ['HS256'],
      audience: ADMIN_JWT_AUDIENCE,
      issuer: ADMIN_JWT_ISSUER,
    }) as AdminJwtPayload;
  } catch {
    return reply.code(401).send({ error: 'Invalid or expired token' });
  }

  // The token is valid, but the admin it refers to may have been deleted or
  // deactivated since it was issued. Reject those tokens up front so downstream
  // handlers never act on behalf of a non-existent admin (which would otherwise
  // surface as an opaque foreign-key error).
  const admin = await request.server.adminRepo.findById(decoded.sub);
  if (!admin) {
    return reply.code(401).send({ error: 'Your admin account no longer exists' });
  }
  if (!admin.isActive) {
    return reply.code(401).send({ error: 'Your admin account is not active' });
  }

  // A valid JWT is not enough: its session must still be open (not logged out
  // from « Sessions ouvertes »). Tokens issued before sessions existed have none.
  const session = await request.server.adminSessionRepo.findValidByHash(hashToken(token));
  if (!session || session.adminId !== admin.id) {
    return reply.code(401).send({ error: 'Your session has ended — please log in again' });
  }
  if (Date.now() - session.lastSeenAt.getTime() > SESSION_TOUCH_INTERVAL_MS) {
    await request.server.adminSessionRepo.touch(session.id);
  }

  request.adminSessionId = session.id;

  request.adminId = admin.id;
  request.adminName = `${admin.firstName} ${admin.lastName}`;
  request.adminEmail = admin.email;
  request.adminRole = admin.role;
}

function getAdminJwtSecret(): string {
  const configured = process.env.ADMIN_JWT_SECRET;
  if (configured && configured.length >= 32) return configured;

  if (process.env.NODE_ENV === 'production') {
    throw new Error('ADMIN_JWT_SECRET must be configured with at least 32 characters in production');
  }

  return configured || DEVELOPMENT_ADMIN_JWT_SECRET;
}

export async function superAdminGuard(request: FastifyRequest, reply: FastifyReply) {
  if (request.adminRole !== 'super_admin') {
    return reply.code(403).send({ error: 'Super admin access required' });
  }
}