import type { FastifyRequest, FastifyReply } from 'fastify';
import jwt from 'jsonwebtoken';
import type { RoleName } from '../entities/index.js';

const DEVELOPMENT_JWT_SECRET = 'i-booking-dev-secret-change-in-production';
const JWT_ISSUER = 'i-booking-user';
const JWT_AUDIENCE = 'i-booking-api';

export interface JwtPayload {
  sub: string;
  sessionId: string;
  tokenType: 'access';
}

export function assertUserAuthConfig(): void {
  getJwtSecret();
}

export function getAccessTokenTtlSeconds(): number {
  const configured = Number(process.env.JWT_ACCESS_TTL_SECONDS);
  return Number.isFinite(configured) && configured > 0 ? configured : 24 * 60 * 60;
}

declare module 'fastify' {
  interface FastifyRequest {
    userId: string;
    /** Set by `requireRole`. */
    userRole: RoleName;
  }
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, getJwtSecret(), {
    algorithm: 'HS256',
    audience: JWT_AUDIENCE,
    issuer: JWT_ISSUER,
    expiresIn: getAccessTokenTtlSeconds(),
  });
}

export async function authGuard(request: FastifyRequest, reply: FastifyReply) {
  const header = request.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return reply.code(401).send({ error: 'Missing or invalid authorization header' });
  }

  let decoded: JwtPayload;
  try {
    const token = header.slice(7);
    decoded = jwt.verify(token, getJwtSecret(), {
      algorithms: ['HS256'],
      audience: JWT_AUDIENCE,
      issuer: JWT_ISSUER,
    }) as JwtPayload;
  } catch {
    return reply.code(401).send({ error: 'Invalid or expired token' });
  }

  if (
    decoded.tokenType !== 'access'
    || typeof decoded.sub !== 'string'
    || typeof decoded.sessionId !== 'string'
  ) {
    return reply.code(401).send({ error: 'Invalid or expired token' });
  }

  const session = await request.server.userRefreshSessionRepo.findById(decoded.sessionId);
  if (
    !session
    || session.userId !== decoded.sub
    || session.revokedAt
    || session.expiresAt <= new Date()
  ) {
    return reply.code(401).send({ error: 'Invalid or expired token' });
  }

  request.userId = decoded.sub;
}

/**
 * Role guard — use after `authGuard`: `onRequest: [authGuard, requireRole('PROPRIETAIRE')]`.
 * Also rejects accounts that have been deactivated since the token was issued.
 */
export function requireRole(...allowed: RoleName[]) {
  return async function roleGuard(request: FastifyRequest, reply: FastifyReply) {
    const user = await request.server.userRepo.findById(request.userId);
    if (!user || !user.isActive) {
      return reply.code(403).send({ error: 'Account is not active' });
    }

    const role = await request.server.roleRepo.findById(user.roleId);
    if (!role || !allowed.includes(role.name)) {
      return reply.code(403).send({ error: `This action requires the ${allowed.join(' or ')} role` });
    }

    request.userRole = role.name;
  };
}

function getJwtSecret(): string {
  const configured = process.env.JWT_SECRET;
  if (configured && configured.length >= 32) return configured;

  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be configured with at least 32 characters in production');
  }

  return configured || DEVELOPMENT_JWT_SECRET;
}