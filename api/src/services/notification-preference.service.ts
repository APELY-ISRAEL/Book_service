import type { INotificationPreferenceRepo, NotificationChannel } from '../repositories/interfaces.js';
import type { UpdateNotificationPreferencesInput } from '../contracts/v1/notification-preference/index.js';

const CHANNELS: NotificationChannel[] = ['push', 'sms', 'email', 'waitlist'];

export interface NotificationPreferenceView {
  channel: NotificationChannel;
  enabled: boolean;
  updatedAt: Date | null;
}

/** Per-channel switches. A channel never touched is enabled. */
export class NotificationPreferenceService {
  constructor(private repo: INotificationPreferenceRepo) {}

  async list(userId: string): Promise<NotificationPreferenceView[]> {
    const stored = new Map((await this.repo.findByUserId(userId)).map((row) => [row.channel, row]));
    return CHANNELS.map((channel) => {
      const row = stored.get(channel);
      return { channel, enabled: row?.enabled ?? true, updatedAt: row?.updatedAt ?? null };
    });
  }

  async update(userId: string, input: UpdateNotificationPreferencesInput): Promise<NotificationPreferenceView[]> {
    await this.repo.upsertMany(userId, input.preferences);
    return this.list(userId);
  }
}
