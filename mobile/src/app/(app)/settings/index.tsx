import { router } from 'expo-router';
import { Bell, FileText, Globe, KeyRound, LifeBuoy, Lock, Trash2, UserRound } from 'lucide-react-native';
import { useState } from 'react';
import { Alert } from 'react-native';

import { AppVersion } from '@/components/account/app-version';
import { SettingsRow } from '@/components/account/settings-row';
import { SettingsSection } from '@/components/account/settings-section';
import { AppScreen } from '@/components/navigation/app-screen';

const soon = (title: string) => Alert.alert(title, 'Cette page arrive dans une prochaine version.');

export default function SettingsScreen() {
  const [notifications, setNotifications] = useState(true);

  const deleteAccount = () =>
    Alert.alert('Supprimer votre compte ?', 'Vos rendez-vous à venir seront annulés. Cette action est définitive.', [
      { text: 'Annuler', style: 'cancel' },
      // API — await userService.deleteMe(); await signOut();
      { text: 'Supprimer', style: 'destructive', onPress: () => router.replace('/auth/welcome') },
    ]);

  return (
    <AppScreen title="Paramètres" hasTabBar={false}>
      <SettingsSection title="Compte">
        <SettingsRow icon={UserRound} label="Modifier le profil" onPress={() => router.navigate('/profile')} />
        <SettingsRow icon={KeyRound} label="Mot de passe" onPress={() => router.navigate('/settings/password')} />
      </SettingsSection>

      <SettingsSection title="Préférences">
        <SettingsRow
          icon={Bell}
          label="Notifications"
          description="Rappels, confirmations et créneaux libérés"
          enabled={notifications}
          onToggle={setNotifications}
        />
        <SettingsRow icon={Globe} label="Langue" value="Français" />
      </SettingsSection>

      <SettingsSection title="Aide & confidentialité">
        <SettingsRow icon={LifeBuoy} label="Centre d'aide" onPress={() => soon("Centre d'aide")} />
        <SettingsRow icon={FileText} label="Conditions d'utilisation" onPress={() => soon("Conditions d'utilisation")} />
        <SettingsRow icon={Lock} label="Politique de confidentialité" onPress={() => soon('Politique de confidentialité')} />
      </SettingsSection>

      <SettingsSection title="Zone sensible">
        <SettingsRow icon={Trash2} label="Supprimer mon compte" danger onPress={deleteAccount} />
      </SettingsSection>

      <AppVersion />
    </AppScreen>
  );
}
