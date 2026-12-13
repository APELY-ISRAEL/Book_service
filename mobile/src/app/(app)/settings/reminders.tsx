import { router } from 'expo-router';
import { BellOff, CloudOff, ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';
import { Alert } from 'react-native';

import { NotificationList } from '@/components/client/reminders/notification-list';
import { NotificationPreview } from '@/components/client/reminders/notification-preview';
import { RemindersIntro } from '@/components/client/reminders/reminders-intro';
import { AppScreen } from '@/components/navigation/app-screen';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { InfoBanner } from '@/components/ui/info-banner';
import { LoadingState } from '@/components/ui/loading-state';
import { SectionHeader } from '@/components/ui/section-header';
import { useApiQuery } from '@/hooks/use-api-query';
import { useNotifications } from '@/providers/notifications-provider';
import { bookingService, isUpcoming } from '@/services/booking.service';
import { notificationService } from '@/services/notification.service';
import type { AppNotification } from '@/types/notification';
import { getErrorMessage } from '@/utils/api-error-message';

export default function RemindersScreen() {
  const [confirming, setConfirming] = useState(false);
  const { refresh: refreshBadge } = useNotifications();

  const notifications = useApiQuery(() => notificationService.list().then((page) => page.data), [], {
    reloadOnFocus: true,
  });

  const list = notifications.data ?? [];
  const unreadCount = list.filter((n) => !n.isRead).length;
  const latestReminder = list.find((n) => n.type === 'booking_reminder' && n.bookingId);

  // The reminder's booking: its quick actions only make sense while it is still to come.
  const reminderBooking = useApiQuery(
    () => bookingService.get(latestReminder!.bookingId!),
    [latestReminder?.bookingId],
    { enabled: !!latestReminder?.bookingId },
  );
  const booking = reminderBooking.data;
  const showPreview = latestReminder && booking && isUpcoming({ booking });

  const markRead = async (ids?: string[]) => {
    const previous = notifications.data;
    notifications.setData((current = []) =>
      current.map((n) => (!ids || ids.includes(n.id) ? { ...n, isRead: true } : n)),
    );
    try {
      await notificationService.markRead(ids);
    } catch {
      if (previous) notifications.setData(previous);
    } finally {
      refreshBadge();
    }
  };

  const open = (notification: AppNotification) => {
    if (!notification.isRead) markRead([notification.id]);
    if (notification.bookingId) router.navigate('/client/appointments');
  };

  const confirmPresence = async () => {
    if (!booking || !latestReminder) return;
    setConfirming(true);
    try {
      reminderBooking.setData(await bookingService.confirmPresence(booking.id));
      if (!latestReminder.isRead) markRead([latestReminder.id]);
    } catch (error) {
      Alert.alert('Confirmation impossible', getErrorMessage(error));
    } finally {
      setConfirming(false);
    }
  };

  const renderNotifications = () => {
    if (notifications.loading) return <LoadingState />;
    if (notifications.error && !notifications.data) {
      return (
        <EmptyState
          icon={CloudOff}
          title="Chargement impossible"
          message={notifications.error}
          actionLabel="Réessayer"
          onAction={notifications.reload}
        />
      );
    }
    if (list.length === 0) {
      return (
        <EmptyState
          icon={BellOff}
          title="Aucune notification"
          message="Vos rappels de rendez-vous apparaîtront ici, la veille de chaque rendez-vous."
        />
      );
    }
    return <NotificationList notifications={list.slice(0, 5)} onPressItem={open} />;
  };

  return (
    <AppScreen title="Rappels" hasTabBar={false} showBack>
      <RemindersIntro unreadCount={unreadCount} />

      {showPreview && (
        <NotificationPreview
          notification={latestReminder}
          confirmed={booking.presenceConfirmedAt !== null}
          confirming={confirming}
          canConfirm={booking.status === 'ACCEPTED'}
          onConfirm={confirmPresence}
          onReschedule={() => open(latestReminder)}
        />
      )}

      <SectionHeader
        title="Notifications récentes"
        aside={unreadCount > 0 ? 'Tout marquer lu' : undefined}
        onAsidePress={() => markRead()}
      />

      {renderNotifications()}

      {list.length > 0 && (
        <Button
          variant="soft"
          size="medium"
          title="Voir toutes les notifications"
          onPress={() => router.navigate('/settings/notifications')}
        />
      )}

      <InfoBanner icon={ShieldCheck}>
        <AppText variant="label">Zéro frais d&apos;annulation tardive. </AppText>
        Grâce au rappel la veille, vous pouvez modifier votre rendez-vous tant qu&apos;il n&apos;a pas commencé.
      </InfoBanner>
    </AppScreen>
  );
}
