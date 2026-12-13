import { router } from 'expo-router';
import {
  AlarmClock,
  AtSign,
  BellRing,
  CalendarDays,
  Camera,
  FileText,
  Globe,
  Hourglass,
  ImageOff,
  Inbox,
  KeyRound,
  LifeBuoy,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageSquareText,
  Trash2,
  UserRound,
  type LucideIcon,
} from 'lucide-react-native';
import { Alert } from 'react-native';

import { AppVersion } from '@/components/account/app-version';
import { SettingsProfileCard } from '@/components/account/settings-profile-card';
import { SettingsRow } from '@/components/account/settings-row';
import { SettingsSection } from '@/components/account/settings-section';
import { AppScreen } from '@/components/navigation/app-screen';
import { LoadingState } from '@/components/ui/loading-state';
import { useApiQuery } from '@/hooks/use-api-query';
import { useAuth } from '@/hooks/use-auth';
import { useAvatarUpload } from '@/hooks/use-avatar-upload';
import { useNotifications } from '@/providers/notifications-provider';
import { notificationService, toPreferences } from '@/services/notification.service';
import { userService } from '@/services/user.service';
import type { NotificationChannel } from '@/types/notification';
import { getErrorMessage } from '@/utils/api-error-message';

const CHANNEL_ICONS: Record<NotificationChannel, LucideIcon> = {
  push: BellRing,
  sms: MessageSquareText,
  email: Mail,
  waitlist: Hourglass,
};

export default function SettingsScreen() {
  const { user, signOut } = useAuth();
  const { unreadCount } = useNotifications();
  const avatar = useAvatarUpload();
  const preferences = useApiQuery(() => notificationService.getPreferences().then(toPreferences), [], {
    reloadOnFocus: true,
  });

  if (!user) return null;

  const togglePreference = async (channel: NotificationChannel, enabled: boolean) => {
    const previous = preferences.data;
    preferences.setData((current = []) => current.map((p) => (p.channel === channel ? { ...p, enabled } : p)));
    try {
      await notificationService.updatePreferences([{ channel, enabled }]);
    } catch (error) {
      if (previous) preferences.setData(previous);
      Alert.alert('Préférence non enregistrée', getErrorMessage(error));
    }
  };

  const confirmSignOut = () =>
    Alert.alert('Se déconnecter ?', `Connecté en tant que ${user.firstName} ${user.lastName}.`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Se déconnecter',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/auth/login');
        },
      },
    ]);

  const deleteAccount = () =>
    Alert.alert(
      'Supprimer votre compte ?',
      'Vos informations et votre historique seront effacés. Cette action est définitive.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await userService.deleteMe();
              await signOut();
              router.replace('/auth/welcome');
            } catch (error) {
              Alert.alert('Suppression impossible', getErrorMessage(error));
            }
          },
        },
      ],
    );

  return (
    <AppScreen title="Paramètres" hasTabBar={false}>
      <SettingsProfileCard user={user} onEdit={() => router.navigate({ pathname: '/profile', params: { tab: 'info' } })} />

      <SettingsSection title="Compte">
        <SettingsRow
          icon={UserRound}
          label="Informations personnelles"
          description="Nom, prénom, téléphone et ville"
          onPress={() => router.navigate({ pathname: '/profile', params: { tab: 'info' } })}
        />
        <SettingsRow
          icon={Camera}
          label="Photo de profil"
          description={avatar.uploading ? 'Envoi en cours…' : user.avatarUrl ? 'Changer la photo' : 'Ajouter une photo'}
          onPress={avatar.uploading ? undefined : avatar.pick}
        />
        {user.avatarUrl && !avatar.uploading && (
          <SettingsRow icon={ImageOff} label="Retirer la photo" onPress={avatar.remove} />
        )}
        <SettingsRow
          icon={KeyRound}
          label="Mot de passe"
          description="Changer votre mot de passe"
          onPress={() => router.navigate({ pathname: '/profile', params: { tab: 'password' } })}
        />
        <SettingsRow icon={AtSign} label="Adresse e-mail" description={user.email ?? '—'} />
      </SettingsSection>

      <SettingsSection title="Notifications">
        <SettingsRow
          icon={Inbox}
          label="Mes notifications"
          description="Réservations acceptées, refusées, rappels…"
          value={unreadCount > 0 ? `${unreadCount} non lue${unreadCount > 1 ? 's' : ''}` : undefined}
          onPress={() => router.navigate('/settings/notifications')}
        />
        {preferences.data
          ? preferences.data.map(({ channel, title, description, enabled }) => (
              <SettingsRow
                key={channel}
                icon={CHANNEL_ICONS[channel]}
                label={title}
                description={description}
                enabled={enabled}
                onToggle={(value) => togglePreference(channel, value)}
              />
            ))
          : preferences.loading && <LoadingState />}
      </SettingsSection>

      <SettingsSection title="Réservations">
        <SettingsRow
          icon={AlarmClock}
          label="Rappels de rendez-vous"
          description="Rappel de la veille et confirmation de présence"
          onPress={() => router.navigate('/settings/reminders')}
        />
        <SettingsRow
          icon={CalendarDays}
          label="Mes rendez-vous"
          description="À venir et historique"
          onPress={() => router.navigate('/client/appointments')}
        />
        <SettingsRow
          icon={Hourglass}
          label="Alertes de créneaux"
          description="Être prévenu quand un créneau se libère"
          onPress={() => router.navigate('/settings/slot-alerts')}
        />
      </SettingsSection>

      <SettingsSection title="Préférences">
        <SettingsRow icon={Globe} label="Langue" value="Français" />
        <SettingsRow
          icon={MapPin}
          label="Ville"
          description="Utilisée pour l'écran Explorer"
          value={user.city ?? 'À renseigner'}
          onPress={() => router.navigate({ pathname: '/profile', params: { tab: 'info' } })}
        />
      </SettingsSection>

      <SettingsSection title="Aide & confidentialité">
        <SettingsRow
          icon={LifeBuoy}
          label="Centre d'aide"
          onPress={() => router.navigate({ pathname: '/settings/legal', params: { page: 'help' } })}
        />
        <SettingsRow
          icon={FileText}
          label="Conditions d'utilisation"
          onPress={() => router.navigate({ pathname: '/settings/legal', params: { page: 'terms' } })}
        />
        <SettingsRow
          icon={Lock}
          label="Politique de confidentialité"
          onPress={() => router.navigate({ pathname: '/settings/legal', params: { page: 'privacy' } })}
        />
      </SettingsSection>

      <SettingsSection title="Session">
        <SettingsRow icon={LogOut} label="Se déconnecter" onPress={confirmSignOut} />
      </SettingsSection>

      <SettingsSection title="Zone sensible">
        <SettingsRow
          icon={Trash2}
          label="Supprimer mon compte"
          description="Définitif : vos données seront effacées"
          danger
          onPress={deleteAccount}
        />
      </SettingsSection>

      <AppVersion />
    </AppScreen>
  );
}
