import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { AppColors } from '@/constants/colors';
import { Radius, Sizes } from '@/constants/layout';

interface DrawerLinkProps {
  label: string;
  icon: LucideIcon;
  active?: boolean;
  /** Number shown on the right, e.g. unread notifications. */
  count?: number;
  danger?: boolean;
  onPress: () => void;
}

export function DrawerLink({ label, icon: Icon, active, count, danger, onPress }: DrawerLinkProps) {
  const color = danger ? AppColors.error : active ? AppColors.primary : AppColors.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [styles.link, active && styles.active, pressed && styles.pressed]}>
      <Icon size={Sizes.icon} color={color} />
      <AppText variant="label" color={danger ? 'error' : active ? 'primary' : 'text'} style={styles.label}>
        {label}
      </AppText>
      {!!count && (
        <View style={styles.count}>
          <AppText variant="caption" color="textOnPrimary">
            {count}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 14,
    borderRadius: Radius.md,
  },
  active: {
    backgroundColor: AppColors.surfaceSelected,
  },
  pressed: {
    opacity: 0.7,
  },
  label: {
    flex: 1,
  },
  count: {
    minWidth: 22,
    paddingHorizontal: 6,
    borderRadius: Radius.pill,
    alignItems: 'center',
    backgroundColor: AppColors.warning,
  },
});
