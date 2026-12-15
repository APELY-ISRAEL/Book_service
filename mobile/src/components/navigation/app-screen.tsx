import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';

import { Screen } from '@/components/ui/screen';

import { AppHeader } from './app-header';

interface AppScreenProps {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  /** Inside the tabs, the tab bar already handles the bottom inset. */
  hasTabBar?: boolean;
  /** Sub-page: back arrow instead of the menu. */
  showBack?: boolean;
}

/** Frame of the signed-in screens: a fixed header, then the sections spaced evenly (they scroll). */
export function AppScreen({ title, children, footer, hasTabBar = true, showBack = false }: AppScreenProps) {
  return (
    <Screen
      edges={hasTabBar ? ['top'] : ['top', 'bottom']}
      contentStyle={styles.content}
      header={<AppHeader title={title} showBack={showBack} />}
      footer={footer}>
      {children}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 20,
    paddingTop: 8,
  },
});
