import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { AppColors } from '@/constants/colors';
import { Sizes } from '@/constants/layout';

interface ScreenProps {
  children: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  /** Stays visible above the scrolling content, e.g. the page header. */
  header?: ReactNode;
  /** Stays visible under the scrolling content, e.g. a confirm bar. */
  footer?: ReactNode;
  /** Inside the tabs, the tab bar already handles the bottom inset. */
  edges?: Edge[];
}

/**
 * Screen frame: safe area, keyboard avoidance and scroll.
 * The content grows to full height, so `marginTop: 'auto'` pins a footer to the bottom.
 */
export function Screen({ children, contentStyle, header, footer, edges = ['top', 'bottom'] }: ScreenProps) {
  return (
    <SafeAreaView style={styles.root} edges={edges}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {header && <View style={styles.header}>{header}</View>}
        <ScrollView
          contentContainerStyle={[styles.content, contentStyle]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
        {footer && <View style={styles.footer}>{footer}</View>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: Sizes.screenPadding,
    paddingTop: 12,
    paddingBottom: 24,
  },
  header: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: Sizes.screenPadding,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: AppColors.background,
  },
  footer: {
    paddingHorizontal: Sizes.screenPadding,
    paddingTop: 12,
    paddingBottom: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: AppColors.divider,
    backgroundColor: AppColors.surface,
  },
});
