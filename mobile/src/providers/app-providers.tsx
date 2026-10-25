import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import type { PropsWithChildren } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AppColors } from '@/constants/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';

// Navigators paint this colour behind the screens, e.g. around the rounded tab bar.
const LightTheme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: AppColors.background } };

export function AppProviders({ children }: PropsWithChildren) {
  const colorScheme = useColorScheme();

  return (
    // The drawer menu needs the gesture handler root to be swiped open.
    <GestureHandlerRootView style={styles.root}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : LightTheme}>{children}</ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
