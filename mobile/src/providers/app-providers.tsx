import { DefaultTheme, ThemeProvider } from 'expo-router';
import type { PropsWithChildren } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { FlashToast } from '@/components/ui/flash-toast';
import { AppColors } from '@/constants/colors';

// Navigators paint this colour behind the screens, e.g. around the rounded tab bar.
// The app only has a light design: with the phone in dark mode, the dark theme
// painted black corners around the tab bar.
const LightTheme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: AppColors.background } };

export function AppProviders({ children }: PropsWithChildren) {
  return (
    // The drawer menu needs the gesture handler root to be swiped open.
    <GestureHandlerRootView style={styles.root}>
      <ThemeProvider value={LightTheme}>
        {children}
        <FlashToast />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
