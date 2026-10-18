import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';

/** Opaque random token (refresh tokens, activation links). 48 bytes → 64 base64url chars. */
export const generateToken = (): string => randomBytes(48).toString('base64url');

/** SHA-256 hex digest: only hashes of tokens/OTPs are stored in the database. */
export const sha256 = (value: string): string => createHash('sha256').update(value).digest('hex');

/** 6-digit numeric OTP. */
export const generateOtpCode = (): string => randomInt(0, 1_000_000).toString().padStart(6, '0');

/** Constant-time comparison of two hex digests. */
export function safeEqualHex(a: string, b: string): boolean {
  const left = Buffer.from(a, 'hex');
  const right = Buffer.from(b, 'hex');
  return left.length === right.length && timingSafeEqual(left, right);
}
