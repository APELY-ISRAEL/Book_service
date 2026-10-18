import { eq, and, gt, isNull } from 'drizzle-orm';
import type { AdminTokenEntity, AdminTokenPurpose } from '../../entities/index.js';
import type { IAdminTokenRepo } from '../interfaces.js';
import type { Database } from '../../db/index.js';
import { adminTokens } from '../../db/schema.js';
import { firstOrNull, firstOrThrow } from './utils.js';

export class PgAdminTokenRepo implements IAdminTokenRepo {
  constructor(private db: Database) {}

  async create(token: AdminTokenEntity): Promise<AdminTokenEntity> {
    const rows = await this.db.insert(adminTokens).values(token).returning();
    return firstOrThrow(rows, 'admin_tokens');
  }

  async findValidByHash(tokenHash: string, purpose: AdminTokenPurpose): Promise<AdminTokenEntity | null> {
    const rows = await this.db
      .select()
      .from(adminTokens)
      .where(
        and(
          eq(adminTokens.tokenHash, tokenHash),
          eq(adminTokens.purpose, purpose),
          isNull(adminTokens.usedAt),
          gt(adminTokens.expiresAt, new Date()),
        ),
      );
    return firstOrNull(rows);
  }

  async markUsed(id: string): Promise<void> {
    await this.db.update(adminTokens).set({ usedAt: new Date() }).where(eq(adminTokens.id, id));
  }

  async invalidateAll(adminId: string, purpose: AdminTokenPurpose): Promise<void> {
    await this.db
      .update(adminTokens)
      .set({ usedAt: new Date() })
      .where(
        and(
          eq(adminTokens.adminId, adminId),
          eq(adminTokens.purpose, purpose),
          isNull(adminTokens.usedAt),
        ),
      );
  }
}