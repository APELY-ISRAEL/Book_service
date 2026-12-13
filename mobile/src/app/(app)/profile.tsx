import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { ChangePasswordForm } from '@/components/account/change-password-form';
import { ProfileAvatar } from '@/components/account/profile-avatar';
import { ProfileInfoForm } from '@/components/account/profile-info-form';
import { AppScreen } from '@/components/navigation/app-screen';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { useAuth } from '@/hooks/use-auth';
import { useAvatarUpload } from '@/hooks/use-avatar-upload';

type Tab = 'info' | 'password';

export default function ProfileScreen() {
  const params = useLocalSearchParams<{ tab?: Tab }>();
  const { user } = useAuth();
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

  return (
    <AppScreen title="Mon profil" hasTabBar={false}>
      <ProfileAvatar
        firstName={user.firstName}
        lastName={user.lastName}
        email={user.email ?? ''}
        avatarUrl={user.avatarUrl}
        uploading={avatar.uploading}
        onChangePhoto={avatar.pick}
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
    </AppScreen>
  );
}
