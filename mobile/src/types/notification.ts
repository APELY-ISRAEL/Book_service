/** Mirror of the API contract (api/src/contracts/v1/notification). */
export interface AppNotification {
  id: string;
  bookingId: string | null;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

/** Proposé : notification channels the user can turn on or off. */
export type NotificationChannel = 'push' | 'sms' | 'email' | 'waitlist';

export interface NotificationPreference {
  channel: NotificationChannel;
  title: string;
  description: string;
  enabled: boolean;
}
