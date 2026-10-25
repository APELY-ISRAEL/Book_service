import { CircleAlert, Info, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';

import { AppText } from './app-text';

type BannerTone = 'soft' | 'outline' | 'error';

export interface InfoBannerProps {
  children: ReactNode;
  tone?: BannerTone;
  icon?: LucideIcon;
  style?: StyleProp<ViewStyle>;
}

export function InfoBanner({ children, tone = 'soft', icon, style }: InfoBannerProps) {
  const Icon = icon ?? (tone === 'error' ? CircleAlert : Info);
  const color = tone === 'error' ? AppColors.error : AppColors.primary;

  return (
    <View
      style={[styles.banner, styles[tone], style]}
      accessibilityRole={tone === 'error' ? 'alert' : undefined}
      accessibilityLiveRegion={tone === 'error' ? 'assertive' : undefined}>
      <Icon size={20} color={color} />
      <AppText variant="small" color={tone === 'error' ? 'error' : 'text'} style={styles.text}>
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: Radius.lg,
  },
  soft: {
    backgroundColor: AppColors.surfaceSelected,
  },
  outline: {
    backgroundColor: AppColors.surface,
    borderWidth: 1,
    borderColor: AppColors.divider,
  },
  error: {
    backgroundColor: AppColors.errorSoft,
  },
  text: {
    flex: 1,
  },
});
