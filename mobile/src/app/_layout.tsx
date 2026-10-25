import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import { FontAssets } from '@/constants/typography';
import { AppProviders } from '@/providers/app-providers';
// API — import { useAuth } from '@/hooks/use-auth';
// API — import { AuthProvider } from '@/providers/auth-provider';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  // API — keep the native splash until the stored session is known (no login screen flash).
  // const { isRestoring } = useAuth();
  // if (isRestoring) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="aniamtion" options={{ animation: 'none' }} />
      <Stack.Screen name="auth" options={{ animation: 'fade' }} />
      <Stack.Screen name="(app)" options={{ animation: 'fade' }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(FontAssets);
  const ready = fontsLoaded || !!fontError;

  // The native splash (same green as the intro) stays until the fonts are ready.
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <AppProviders>
      {/* API — <AuthProvider> */}
      <RootNavigator />
      {/* API — </AuthProvider> */}
    </AppProviders>
  );
}
