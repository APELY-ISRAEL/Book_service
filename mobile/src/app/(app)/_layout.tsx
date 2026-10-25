// API — import { Redirect } from 'expo-router';

import { AppDrawer } from '@/components/navigation/app-drawer';
// API — import { useAuth } from '@/hooks/use-auth';

export default function AppLayout() {
  // API — the signed-in part of the app is reserved to signed-in users.
  // const { isAuthenticated } = useAuth();
  // if (!isAuthenticated) return <Redirect href="/auth/welcome" />;

  return <AppDrawer />;
}
