import { router } from 'expo-router';
import { BellOff, ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';

import { NotificationList } from '@/components/client/reminders/notification-list';
import { NotificationPreferences } from '@/components/client/reminders/notification-preferences';
import { NotificationPreview } from '@/components/client/reminders/notification-preview';
import { RemindersIntro } from '@/components/client/reminders/reminders-intro';
import { AppScreen } from '@/components/navigation/app-screen';
import { AppText } from '@/components/ui/app-text';
import { EmptyState } from '@/components/ui/empty-state';
import { InfoBanner } from '@/components/ui/info-banner';
import { SectionHeader } from '@/components/ui/section-header';
// API — GET /me/notifications, POST /me/notifications/read. Preferences: route proposée.
import { NOTIFICATION_PREFERENCES, NOTIFICATIONS } from '@/mocks/notifications';
import type { AppNotification } from '@/types/notification';

export default function RemindersScreen() {
  const [notifications, setNotifications] = useState(NOTIFICATIONS);
  const [preferences, setPreferences] = useState(NOTIFICATION_PREFERENCES);
  const [presenceConfirmed, setPresenceConfirmed] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const latestReminder = notifications.find((n) => n.bookingId);

  const markRead = (ids?: string[]) =>
    setNotifications((list) => list.map((n) => (!ids || ids.includes(n.id) ? { ...n, isRead: true } : n)));

  const open = (notification: AppNotification) => {
    markRead([notification.id]);
    if (notification.bookingId) router.navigate('/client/appointments');
  };

  return (
    <AppScreen title="Rappels">
      <RemindersIntro unreadCount={unreadCount} />

      {latestReminder && (
        <NotificationPreview
          notification={latestReminder}
          confirmed={presenceConfirmed}
          // API — route proposée : POST /bookings/:id/confirm-presence
          onConfirm={() => {
            setPresenceConfirmed(true);
            markRead([latestReminder.id]);
          }}
          onReschedule={() => open(latestReminder)}
        />
      )}

      <SectionHeader
        title="Notifications récentes"
        aside={unreadCount > 0 ? 'Tout marquer lu' : undefined}
        onAsidePress={() => markRead()}
      />

      {notifications.length === 0 ? (
        <EmptyState
          icon={BellOff}
          title="Aucune notification"
          message="Vos rappels de rendez-vous apparaîtront ici, la veille de chaque rendez-vous."
        />
      ) : (
        <NotificationList notifications={notifications} onPressItem={open} />
      )}

      <SectionHeader title="Préférences de notifications" aside="Automatique" />
      <NotificationPreferences
        preferences={preferences}
        onToggle={(channel, enabled) =>
          setPreferences((list) => list.map((p) => (p.channel === channel ? { ...p, enabled } : p)))
        }
      />

      <InfoBanner icon={ShieldCheck}>
        <AppText variant="label">Zéro frais d&apos;annulation tardive. </AppText>
        Grâce au rappel la veille, vous pouvez modifier votre rendez-vous jusqu&apos;à 6 heures avant sans pénalité.
      </InfoBanner>
    </AppScreen>
  );
}
