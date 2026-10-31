import { and, eq, sql } from 'drizzle-orm';
import type { INotificationPreferenceRepo, NotificationChannel, NotificationPreferenceEntity } from '../interfaces.js';
import type { Database } from '../../db/index.js';
import { notificationPreferences } from '../../db/schema.js';
import { firstOrNull } from './utils.js';

export class PgNotificationPreferenceRepo implements INotificationPreferenceRepo {
  constructor(private db: Database) {}

  async findByUserId(userId: string): Promise<NotificationPreferenceEntity[]> {
    return this.db.select().from(notificationPreferences).where(eq(notificationPreferences.userId, userId));
  }

  async upsertMany(
    userId: string,
    preferences: { channel: NotificationChannel; enabled: boolean }[],
  ): Promise<NotificationPreferenceEntity[]> {
    if (preferences.length > 0) {
      await this.db
        .insert(notificationPreferences)
        .values(preferences.map((preference) => ({ userId, ...preference })))
        .onConflictDoUpdate({
          target: [notificationPreferences.userId, notificationPreferences.channel],
          set: { enabled: sql`excluded.enabled`, updatedAt: new Date() },
        });
    }
    return this.findByUserId(userId);
  }

  async isEnabled(userId: string, channel: NotificationChannel): Promise<boolean> {
    const rows = await this.db
      .select({ enabled: notificationPreferences.enabled })
      .from(notificationPreferences)
      .where(and(eq(notificationPreferences.userId, userId), eq(notificationPreferences.channel, channel)));
    // No row = enabled.
    return firstOrNull(rows)?.enabled ?? true;
  }
}
