import { CircleAlert, Info, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { AppColors } from '@/constants/colors';
import { infoBannerStyles as styles } from '@/styles/ui/info-banner.styles';

import { AppText } from './app-text';

type BannerTone = 'soft' | 'outline' | 'error';

interface InfoBannerProps {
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
