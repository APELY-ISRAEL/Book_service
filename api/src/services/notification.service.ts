import { createElement } from 'react';
import type { INotificationPreferenceRepo, INotificationRepo, IUserRepo, NotificationEntity, PaginatedResult } from '../repositories/interfaces.js';
import type { MarkNotificationsReadInput, NotificationListQueryInput, NotificationTypeType } from '../contracts/v1/notification/index.js';
import { AppError } from '../lib/errors.js';
import { sendMail } from '../lib/mailer.js';
import { NotificationEmail } from '../functions/notification-email.js';

export class NotificationError extends AppError {}

/** Repos needed to also send notifications by email. */
export interface NotificationMailDeps {
  users: IUserRepo;
  preferences: INotificationPreferenceRepo;
}

export class NotificationService {
  constructor(private repo: INotificationRepo, private mail: NotificationMailDeps | null = null) {}

  /**
   * Create an in-app notification and, when mail deps are given and the user
   * has not turned the « email » channel off, send a copy by email.
   * Never fails the caller's operation.
   */
  async notify(
    userId: string,
    title: string,
    message: string,
    bookingId: string | null = null,
    type: NotificationTypeType = 'general',
  ): Promise<void> {
    try {
      await this.repo.create({ userId, title, message, bookingId, type });
    } catch (err) {
      console.error('[notifications] Failed to create notification', err);
    }
    await this.email(userId, title, message);
  }

  private async email(userId: string, title: string, message: string): Promise<void> {
    if (!this.mail) return;
    try {
      if (!(await this.mail.preferences.isEnabled(userId, 'email'))) return;
      const user = await this.mail.users.findById(userId);
      if (!user) return;
      await sendMail({
        to: user.email,
        subject: title,
        react: createElement(NotificationEmail, { firstName: user.firstName, title, message }),
      });
    } catch (err) {
      console.error('[notifications] Failed to email notification', err);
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
