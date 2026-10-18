import { and, eq, isNull } from 'drizzle-orm';
import type { UserRefreshSessionEntity } from '../../entities/index.js';
import type { Database } from '../../db/index.js';
import { sessionsRefresh } from '../../db/schema.js';
import type { IUserRefreshSessionRepo } from '../interfaces.js';
import { firstOrNull, firstOrThrow } from './utils.js';

export class PgUserRefreshSessionRepo implements IUserRefreshSessionRepo {
  constructor(private db: Database) {}

  async create(session: UserRefreshSessionEntity): Promise<UserRefreshSessionEntity> {
    const rows = await this.db.insert(sessionsRefresh).values(session).returning();
    return firstOrThrow(rows, 'sessions_refresh');
  }

  async findById(id: string): Promise<UserRefreshSessionEntity | null> {
    const rows = await this.db
      .select()
      .from(sessionsRefresh)
      .where(eq(sessionsRefresh.id, id));
    return firstOrNull(rows);
  }

  async findByTokenHash(tokenHash: string): Promise<UserRefreshSessionEntity | null> {
    const rows = await this.db
      .select()
      .from(sessionsRefresh)
      .where(eq(sessionsRefresh.tokenHash, tokenHash));
    return firstOrNull(rows);
  }

  async rotate(currentId: string, replacement: UserRefreshSessionEntity): Promise<boolean> {
    return this.db.transaction(async (tx) => {
      const [revoked] = await tx
        .update(sessionsRefresh)
        .set({
          revokedAt: new Date(),
          replacedBySessionId: replacement.id,
        })
        .where(
          and(
            eq(sessionsRefresh.id, currentId),
            isNull(sessionsRefresh.revokedAt),
          ),
        )
        .returning({ id: sessionsRefresh.id });

      if (!revoked) return false;
      await tx.insert(sessionsRefresh).values(replacement);
      return true;
    });
  }

  async revoke(id: string): Promise<void> {
    await this.db
      .update(sessionsRefresh)
      .set({ revokedAt: new Date() })
      .where(and(eq(sessionsRefresh.id, id), isNull(sessionsRefresh.revokedAt)));
  }

  async revokeFamily(familyId: string): Promise<void> {
    await this.db
      .update(sessionsRefresh)
      .set({ revokedAt: new Date() })
      .where(and(eq(sessionsRefresh.familyId, familyId), isNull(sessionsRefresh.revokedAt)));
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await this.db
      .update(sessionsRefresh)
      .set({ revokedAt: new Date() })
      .where(and(eq(sessionsRefresh.userId, userId), isNull(sessionsRefresh.revokedAt)));
  }
}