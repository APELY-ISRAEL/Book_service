import { Redirect, Stack } from 'expo-router';

import { AppColors } from '@/constants/colors';
import { useAuth } from '@/hooks/use-auth';

export const unstable_settings = { initialRouteName: 'welcome' };

export default function AuthLayout() {
  // A signed-in user skips the auth screens.
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Redirect href="/client/explore" />;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: AppColors.background } }} />
  );
}
