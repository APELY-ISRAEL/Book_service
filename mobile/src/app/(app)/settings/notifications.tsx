import { router } from 'expo-router';
import { BellOff, CheckCheck, CloudOff, Inbox } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { NotificationList } from '@/components/client/reminders/notification-list';
import { AppScreen } from '@/components/navigation/app-screen';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingState } from '@/components/ui/loading-state';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { useApiQuery } from '@/hooks/use-api-query';
import { useNotifications } from '@/providers/notifications-provider';
import { notificationService } from '@/services/notification.service';
import type { AppNotification } from '@/types/notification';
import { getErrorMessage } from '@/utils/api-error-message';

type Filter = 'all' | 'unread';

const PAGE_SIZE = 30;

/** Inbox of the signed-in user: booking accepted/refused, reminders, freed slots… */
export default function NotificationsScreen() {
  const { unreadCount: serverUnread, refresh: refreshBadge } = useNotifications();
  const [filter, setFilter] = useState<Filter>('all');
  const [limit, setLimit] = useState(PAGE_SIZE);

  const page = useApiQuery(() => notificationService.list({ limit }), [limit], { reloadOnFocus: true });

  // A notification arrived while the screen is open (the provider checks every 30 s).
  const { reload } = page;
  useEffect(() => {
    reload();
  }, [serverUnread, reload]);

  const all = page.data?.data ?? [];
  const unreadCount = all.filter((n) => !n.isRead).length;
  const shown = filter === 'unread' ? all.filter((n) => !n.isRead) : all;
  const hasMore = page.data ? page.data.total > all.length && limit < 100 : false;

  const markRead = async (ids?: string[]) => {
    const previous = page.data;
    page.setData((current) =>
      current
        ? { ...current, data: current.data.map((n) => (!ids || ids.includes(n.id) ? { ...n, isRead: true } : n)) }
        : current!,
    );
    try {
      await notificationService.markRead(ids);
    } catch (error) {
      if (previous) page.setData(previous);
      Alert.alert('Action impossible', getErrorMessage(error));
    } finally {
      refreshBadge();
    }
  };

  const open = (notification: AppNotification) => {
    if (!notification.isRead) markRead([notification.id]);
    if (notification.bookingId) router.navigate('/client/appointments');
  };

  const remove = (notification: AppNotification) =>
    Alert.alert('Supprimer cette notification ?', notification.title, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          try {
            await notificationService.delete(notification.id);
            page.setData((current) =>
              current
                ? { ...current, total: current.total - 1, data: current.data.filter((n) => n.id !== notification.id) }
                : current!,
            );
            refreshBadge();
          } catch (error) {
            Alert.alert('Suppression impossible', getErrorMessage(error));
          }
        },
      },
    ]);

  const renderList = () => {
    if (page.loading) return <LoadingState message="Chargement de vos notifications…" />;
    if (page.error && !page.data) {
      return (
        <EmptyState icon={CloudOff} title="Chargement impossible" message={page.error} actionLabel="Réessayer" onAction={page.reload} />
      );
    }
    if (shown.length === 0) {
      return filter === 'unread' ? (
        <EmptyState icon={Inbox} title="Tout est lu" message="Vous êtes à jour : aucune notification non lue." />
      ) : (
        <EmptyState
          icon={BellOff}
          title="Aucune notification"
          message="Vous serez prévenu ici quand un professionnel accepte, refuse ou déplace votre rendez-vous."
        />
      );
    }
    return (
      <>
        <NotificationList notifications={shown} expanded onPressItem={open} onLongPressItem={remove} />
        <AppText variant="caption" color="textMuted" style={{ textAlign: 'center' }}>
          Touchez une notification pour voir le rendez-vous · appui long pour la supprimer
        </AppText>
        {hasMore && (
          <Button variant="soft" size="medium" title="Voir plus" onPress={() => setLimit((l) => Math.min(l + PAGE_SIZE, 100))} />
        )}
      </>
    );
  };

  return (
    <AppScreen title="Notifications" hasTabBar={false} showBack>
      <SegmentedControl
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: 'Toutes', count: page.data ? all.length : undefined },
          { value: 'unread', label: 'Non lues', count: page.data ? unreadCount : undefined },
        ]}
      />

      {unreadCount > 0 && (
        <Button variant="outline" size="medium" title="Tout marquer comme lu" iconLeft={CheckCheck} onPress={() => markRead()} />
      )}

      {renderList()}
    </AppScreen>
  );
}
