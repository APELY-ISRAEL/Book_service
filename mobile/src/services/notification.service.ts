import { apiClient } from '@/lib/api/client';
import type { Paginated } from '@/types/auth';
import type {
  AppNotification,
  NotificationChannel,
  NotificationPreference,
  NotificationPreferenceResponse,
} from '@/types/notification';

/** The signed-in user's in-app notifications and notification channels. */
export const notificationService = {
  list: (query: { page?: number; limit?: number; isRead?: boolean } = {}) =>
    apiClient.get<Paginated<AppNotification>>('/me/notifications', { auth: true, query: { limit: 50, ...query } }),

  unreadCount: () => apiClient.get<{ count: number }>('/me/notifications/unread-count', { auth: true }),

  /** Without `ids`, marks every notification as read. */
  markRead: (ids?: string[]) => apiClient.post<unknown>('/me/notifications/read', ids ? { ids } : {}, { auth: true }),

  delete: (id: string) => apiClient.delete<void>(`/me/notifications/${id}`, { auth: true }),

  getPreferences: () =>
    apiClient.get<NotificationPreferenceResponse[]>('/me/notification-preferences', { auth: true }),

  updatePreferences: (preferences: { channel: NotificationChannel; enabled: boolean }[]) =>
    apiClient.patch<NotificationPreferenceResponse[]>('/me/notification-preferences', { preferences }, { auth: true }),
};

/** Texts of each channel, in the order the screens list them. */
const CHANNELS: { channel: NotificationChannel; title: string; description: string }[] = [
  { channel: 'push', title: 'Notification la veille', description: 'Alerte avec boutons d’action rapide' },
  { channel: 'sms', title: 'Rappel par SMS', description: 'Pour ne manquer aucun rendez-vous' },
  { channel: 'email', title: 'E-mail récapitulatif', description: 'Confirmation d’horaire et reçu' },
  { channel: 'waitlist', title: 'Créneaux libérés', description: 'Prévenu dès qu’un créneau se libère' },
];

export function toPreferences(response: NotificationPreferenceResponse[]): NotificationPreference[] {
  return CHANNELS.map((texts) => ({
    ...texts,
    // A channel without a row is enabled (API default).
    enabled: response.find((p) => p.channel === texts.channel)?.enabled ?? true,
  }));
}
