import { router } from 'expo-router';
import { BellRing, Hourglass, Inbox, Mail, MessageSquareText, type LucideIcon } from 'lucide-react-native';
import { Alert } from 'react-native';

import { SettingsRow } from '@/components/account/settings-row';
import { SettingsSection } from '@/components/account/settings-section';
import { AppScreen } from '@/components/navigation/app-screen';
import { LoadingState } from '@/components/ui/loading-state';
import { useApiQuery } from '@/hooks/use-api-query';
import { useNotifications } from '@/providers/notifications-provider';
import { notificationService, toPreferences } from '@/services/notification.service';
import type { NotificationChannel } from '@/types/notification';
import { getErrorMessage } from '@/utils/api-error-message';

const CHANNEL_ICONS: Record<NotificationChannel, LucideIcon> = {
  push: BellRing,
  sms: MessageSquareText,
  email: Mail,
  waitlist: Hourglass,
};

/** How the client wants to be told: opened from « Notifications » in the menu. */
export default function NotificationPreferencesScreen() {
  const { unreadCount } = useNotifications();
  const preferences = useApiQuery(() => notificationService.getPreferences().then(toPreferences), [], {
    reloadOnFocus: true,
  });

  const toggle = async (channel: NotificationChannel, enabled: boolean) => {
    const previous = preferences.data;
    preferences.setData((current = []) => current.map((p) => (p.channel === channel ? { ...p, enabled } : p)));
    try {
      await notificationService.updatePreferences([{ channel, enabled }]);
    } catch (error) {
      if (previous) preferences.setData(previous);
      Alert.alert('Préférence non enregistrée', getErrorMessage(error));
    }
  };

  return (
    <AppScreen title="Notifications" hasTabBar={false} showBack>
      <SettingsSection title="Boîte de réception">
        <SettingsRow
          icon={Inbox}
          label="Mes notifications"
          description="Réservations acceptées, refusées, rappels…"
          value={unreadCount > 0 ? `${unreadCount} non lue${unreadCount > 1 ? 's' : ''}` : undefined}
          onPress={() => router.navigate('/settings/notifications')}
        />
      </SettingsSection>

      <SettingsSection title="Me prévenir par">
        {preferences.data
          ? preferences.data.map(({ channel, title, description, enabled }) => (
              <SettingsRow
                key={channel}
                icon={CHANNEL_ICONS[channel]}
                label={title}
                description={description}
                enabled={enabled}
                onToggle={(value) => toggle(channel, value)}
              />
            ))
          : preferences.loading && <LoadingState />}
      </SettingsSection>
    </AppScreen>
  );
}
