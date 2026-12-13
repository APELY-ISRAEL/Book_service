import { Redirect } from 'expo-router';
import { useEffect } from 'react';

import { AppDrawer } from '@/components/navigation/app-drawer';
import { useAuth } from '@/hooks/use-auth';
import { NotificationsProvider } from '@/providers/notifications-provider';

export default function AppLayout() {
  // The signed-in part of the app is reserved to signed-in users.
  const { isAuthenticated, refreshUser } = useAuth();

  // The stored profile may be outdated (changed on another device, avatar URL expired).
  useEffect(() => {
    if (isAuthenticated) refreshUser().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  if (!isAuthenticated) return <Redirect href="/auth/login" />;

  return (
    <NotificationsProvider>
      <AppDrawer />
    </NotificationsProvider>
  );
}
