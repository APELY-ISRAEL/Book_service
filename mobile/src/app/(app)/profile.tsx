import { router, useLocalSearchParams } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Alert } from 'react-native';

import { ChangePasswordForm } from '@/components/account/change-password-form';
import { ProfileHeader } from '@/components/account/profile-header';
import { ProfileInfoForm } from '@/components/account/profile-info-form';
import { SettingsRow } from '@/components/account/settings-row';
import { SettingsSection } from '@/components/account/settings-section';
import { AppScreen } from '@/components/navigation/app-screen';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { useAuth } from '@/hooks/use-auth';
import { useAvatarUpload } from '@/hooks/use-avatar-upload';
import { userService } from '@/services/user.service';
import { getErrorMessage } from '@/utils/api-error-message';

type Tab = 'info' | 'password';

export default function ProfileScreen() {
  const params = useLocalSearchParams<{ tab?: Tab }>();
  const { user, signOut } = useAuth();
  const avatar = useAvatarUpload();
  const [tab, setTab] = useState<Tab>(params.tab === 'password' ? 'password' : 'info');

  // Settings can open a given tab while the screen is already mounted.
  const [shownParam, setShownParam] = useState(params.tab);
  if (shownParam !== params.tab) {
    setShownParam(params.tab);
    if (params.tab) setTab(params.tab);
  }

  // The (app) layout only renders for a signed-in user.
  if (!user) return null;

  const changeTab = (next: Tab) => {
    setTab(next);
    router.setParams({ tab: next });
  };

  const deleteAccount = () =>
    Alert.alert('Supprimer votre compte ?', 'Vos informations et votre historique seront effacés. Cette action est définitive.', [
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
    ]);

  return (
    <AppScreen title="Mon profil" hasTabBar={false}>
      <ProfileHeader
        firstName={user.firstName}
        lastName={user.lastName}
        email={user.email ?? ''}
        city={user.city}
        avatarUrl={user.avatarUrl}
        uploading={avatar.uploading}
        onChangePhoto={avatar.pick}
        onRemovePhoto={avatar.remove}
      />


      <SegmentedControl
        value={tab}
        onChange={changeTab}
        options={[
          { value: 'info', label: 'Informations' },
          { value: 'password', label: 'Mot de passe' },
        ]}
      />

      {/* `key`: the form starts again from the saved values when the user changes. */}
      {tab === 'info' ? <ProfileInfoForm key={user.id} user={user} /> : <ChangePasswordForm />}

      <SettingsSection title="Zone sensible">
        <SettingsRow icon={Trash2} label="Supprimer mon compte" description="Définitif : vos données seront effacées" danger onPress={deleteAccount} />
      </SettingsSection>
    </AppScreen>
  );
}

