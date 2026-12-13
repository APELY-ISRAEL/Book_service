/** Mirrors of the API contracts (api/src/contracts/v1/notification and notification-preference). */

export type NotificationType =
  | 'general'
  | 'booking_created'
  | 'booking_confirmed'
  | 'booking_rejected'
  | 'booking_cancelled'
  | 'booking_reminder'
  | 'slot_released'
  | 'subscription';

export interface AppNotification {
  id: string;
  bookingId: string | null;
  type: NotificationType;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export type NotificationChannel = 'push' | 'sms' | 'email' | 'waitlist';

/** `GET /me/notification-preferences`: always one entry per channel. */
export interface NotificationPreferenceResponse {
  channel: NotificationChannel;
  enabled: boolean;
  updatedAt: string | null;
}

/** A preference with the texts the screens show. */
export interface NotificationPreference {
  channel: NotificationChannel;
  title: string;
  description: string;
  enabled: boolean;
}
