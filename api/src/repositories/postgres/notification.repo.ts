import { and, count, desc, eq, inArray } from 'drizzle-orm';
import type { INotificationRepo, NewNotification, NotificationEntity, PaginatedResult } from '../interfaces.js';
import type { NotificationListQueryInput } from '../../contracts/v1/notification/notification.requests.js';
import type { Database } from '../../db/index.js';
import { notifications } from '../../db/schema.js';
import { countOf, firstOrNull, firstOrThrow, offsetOf } from './utils.js';

export class PgNotificationRepo implements INotificationRepo {
  constructor(private db: Database) {}

  async create(notification: NewNotification): Promise<NotificationEntity> {
    const rows = await this.db.insert(notifications).values(notification).returning();
    return firstOrThrow(rows, 'notifications');
  }

  async createMany(items: NewNotification[]): Promise<NotificationEntity[]> {
    if (items.length === 0) return [];
    return this.db.insert(notifications).values(items).returning();
  }

  async findById(id: string): Promise<NotificationEntity | null> {
    const rows = await this.db.select().from(notifications).where(eq(notifications.id, id));
    return firstOrNull(rows);
  }

  async findByUserId(userId: string, query: NotificationListQueryInput): Promise<PaginatedResult<NotificationEntity>> {
    const whereClause = and(
      eq(notifications.userId, userId),
      query.isRead !== undefined ? eq(notifications.isRead, query.isRead) : undefined,
      query.type ? eq(notifications.type, query.type) : undefined,
    );

    const countResult = await this.db
      .select({ value: count() })
      .from(notifications)
      .where(whereClause);

    const rows = await this.db
      .select()
      .from(notifications)
      .where(whereClause)
      .orderBy(desc(notifications.createdAt))
      .limit(query.limit)
      .offset(offsetOf(query.page, query.limit));

    return {
      data: rows,
      total: countOf(countResult),
      page: query.page,
      limit: query.limit,
    };
  }

  async countUnread(userId: string): Promise<number> {
    const result = await this.db
      .select({ value: count() })
      .from(notifications)
      .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
    return countOf(result);
  }

  async markRead(userId: string, ids?: string[]): Promise<number> {
    if (ids && ids.length === 0) return 0;
    const result = await this.db
      .update(notifications)
      .set({ isRead: true })
      .where(and(
        eq(notifications.userId, userId),
        eq(notifications.isRead, false),
        ids ? inArray(notifications.id, ids) : undefined,
      ))
      .returning({ id: notifications.id });
    return result.length;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.delete(notifications).where(eq(notifications.id, id)).returning({ id: notifications.id });
    return result.length > 0;
  }
}
