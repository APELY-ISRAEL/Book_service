// API — import { Redirect } from 'expo-router';

import AppTabs from '@/components/app-tabs';
// API — import { useAuth } from '@/hooks/use-auth';

export default function TabsLayout() {
  // API — tabs are reserved to signed-in users.
  // const { isAuthenticated } = useAuth();
  // if (!isAuthenticated) return <Redirect href="/auth/welcome" />;

  return <AppTabs />;
}
