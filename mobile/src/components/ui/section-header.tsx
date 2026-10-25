import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppColors } from '@/constants/colors';
import { Sizes } from '@/constants/layout';

import { AppText } from './app-text';

interface SectionHeaderProps {
  title: string;
  icon?: LucideIcon;
  /** Muted text or link on the right. */
  aside?: string;
  onAsidePress?: () => void;
}

export function SectionHeader({ title, icon: Icon, aside, onAsidePress }: SectionHeaderProps) {
  return (
    <View style={styles.row}>
      <View style={styles.title}>
        {Icon && <Icon size={20} color={AppColors.primary} />}
        <AppText variant="title" accessibilityRole="header">
          {title}
        </AppText>
      </View>
      {aside &&
        (onAsidePress ? (
          <Pressable accessibilityRole="button" hitSlop={8} onPress={onAsidePress}>
            <AppText variant="label" color="link">
              {aside}
            </AppText>
          </Pressable>
        ) : (
          <AppText variant="small" color="textMuted">
            {aside}
          </AppText>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: Sizes.touch,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
});
