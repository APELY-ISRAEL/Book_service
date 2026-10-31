import { and, eq, inArray } from 'drizzle-orm';
import type { DevicePlatform, IPushTokenRepo, PushTokenEntity } from '../interfaces.js';
import type { Database } from '../../db/index.js';
import { pushTokens } from '../../db/schema.js';
import { firstOrThrow } from './utils.js';

export class PgPushTokenRepo implements IPushTokenRepo {
  constructor(private db: Database) {}

  async upsert(userId: string, token: string, platform: DevicePlatform): Promise<PushTokenEntity> {
    const rows = await this.db
      .insert(pushTokens)
      .values({ userId, token, platform })
      .onConflictDoUpdate({
        target: pushTokens.token,
        set: { userId, platform, lastUsedAt: new Date() },
      })
      .returning();
    return firstOrThrow(rows, 'push_tokens');
  }

  async findByUserIds(userIds: string[]): Promise<PushTokenEntity[]> {
    if (userIds.length === 0) return [];
    return this.db.select().from(pushTokens).where(inArray(pushTokens.userId, userIds));
  }

  async deleteToken(userId: string, token: string): Promise<boolean> {
    const result = await this.db
      .delete(pushTokens)
      .where(and(eq(pushTokens.userId, userId), eq(pushTokens.token, token)))
      .returning({ id: pushTokens.id });
    return result.length > 0;
  }

  async deleteTokens(tokens: string[]): Promise<void> {
    if (tokens.length === 0) return;
    await this.db.delete(pushTokens).where(inArray(pushTokens.token, tokens));
  }
}
