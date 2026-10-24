import { router, type Href } from 'expo-router';
import { ArrowLeft, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { AppColors } from '@/constants/colors';
import { Radius, Sizes } from '@/constants/layout';

interface AuthHeaderProps {
  title: string;
  subtitle?: ReactNode;
  icon?: LucideIcon;
  /** Screen to open when there is no history (deep link, refresh on web). */
  backFallback: Href;
  backLabel?: string;
}

/** Back button, optional icon badge, title and subtitle shared by the auth screens. */
export function AuthHeader({ title, subtitle, icon: Icon, backFallback, backLabel = 'Retour' }: AuthHeaderProps) {
  const goBack = () => (router.canGoBack() ? router.back() : router.replace(backFallback));

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={backLabel}
        hitSlop={8}
        onPress={goBack}
        style={({ pressed }) => [styles.back, pressed && styles.backPressed]}>
        <ArrowLeft size={Sizes.icon} color={AppColors.text} />
      </Pressable>
      {Icon && (
        <View style={styles.badge} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Icon size={30} color={AppColors.primary} />
        </View>
      )}
      <AppText variant="display" accessibilityRole="header" style={[styles.title, Icon && styles.titleAfterBadge]}>
        {title}
      </AppText>
      {subtitle && <AppText color="textMuted">{subtitle}</AppText>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
    marginBottom: 24,
  },
  back: {
    width: Sizes.touch,
    height: Sizes.touch,
    borderRadius: Radius.pill,
    backgroundColor: AppColors.surface,
    borderWidth: 1,
    borderColor: AppColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backPressed: {
    opacity: 0.7,
  },
  badge: {
    width: 64,
    height: 64,
    marginTop: 24,
    marginBottom: 14,
    borderRadius: Radius.xl,
    backgroundColor: AppColors.surfaceSelected,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: 16,
  },
  titleAfterBadge: {
    marginTop: 0,
  },
});
