import type { INotificationRepo, NotificationEntity, PaginatedResult } from '../repositories/interfaces.js';
import type { MarkNotificationsReadInput, NotificationListQueryInput } from '../contracts/v1/notification/index.js';
import { AppError } from '../lib/errors.js';

export class NotificationError extends AppError {}

export class NotificationService {
  constructor(private repo: INotificationRepo) {}

  /** Create an in-app notification. Never fails the caller's operation. */
  async notify(userId: string, title: string, message: string, bookingId: string | null = null): Promise<void> {
    try {
      await this.repo.create({ userId, title, message, bookingId });
    } catch (err) {
      console.error('[notifications] Failed to create notification', err);
    }
  }

  async list(userId: string, query: NotificationListQueryInput): Promise<PaginatedResult<NotificationEntity>> {
    return this.repo.findByUserId(userId, query);
  }

  async unreadCount(userId: string): Promise<{ count: number }> {
    return { count: await this.repo.countUnread(userId) };
  }

  async markRead(userId: string, input: MarkNotificationsReadInput): Promise<{ updated: number }> {
    return { updated: await this.repo.markRead(userId, input.ids) };
  }

  async delete(userId: string, id: string): Promise<void> {
    const notification = await this.repo.findById(id);
    if (!notification || notification.userId !== userId) throw new NotificationError('Notification not found', 404);
    await this.repo.delete(id);
  }
}
