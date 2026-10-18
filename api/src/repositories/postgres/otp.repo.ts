import { eq, and, desc } from 'drizzle-orm';
import type { IOtpRepo, OtpCode, OtpPurpose } from '../interfaces.js';
import type { Database } from '../../db/index.js';
import { otpCodes, users } from '../../db/schema.js';
import { firstOrNull, firstOrThrow } from './utils.js';

export class PgOtpRepo implements IOtpRepo {
  constructor(private db: Database) {}

  async create(otp: OtpCode): Promise<OtpCode> {
    const rows = await this.db.insert(otpCodes).values(otp).returning();
    return firstOrThrow(rows, 'otp_codes');
  }

  async findById(id: string): Promise<OtpCode | null> {
    const rows = await this.db.select().from(otpCodes).where(eq(otpCodes.id, id));
    return firstOrNull(rows);
  }

  async findByEmail(email: string): Promise<OtpCode | null> {
    const user = firstOrNull(await this.db.select({ id: users.id }).from(users).where(eq(users.email, email)));
    if (!user) return null;

    const rows = await this.db
      .select()
      .from(otpCodes)
      .where(and(eq(otpCodes.userId, user.id), eq(otpCodes.used, false)))
      .orderBy(desc(otpCodes.createdAt))
      .limit(1);

    return firstOrNull(rows);
  }

  async findByUserIdAndPurpose(userId: string, purpose: OtpPurpose): Promise<OtpCode[]> {
    return this.db
      .select()
      .from(otpCodes)
      .where(and(eq(otpCodes.userId, userId), eq(otpCodes.purpose, purpose)))
      .orderBy(desc(otpCodes.createdAt));
  }

  async update(id: string, data: Partial<OtpCode>): Promise<OtpCode | null> {
    const rows = await this.db.update(otpCodes)
      .set(data)
      .where(eq(otpCodes.id, id))
      .returning();
    return firstOrNull(rows);
  }

  // Invalide tous les OTP actifs d'un utilisateur pour un purpose donné
  async invalidateAll(userId: string, purpose: OtpPurpose): Promise<void> {
    await this.db
      .update(otpCodes)
      .set({ used: true })
      .where(
        and(
          eq(otpCodes.userId, userId),
          eq(otpCodes.purpose, purpose),
          eq(otpCodes.used, false)
        )
      );
  }
}