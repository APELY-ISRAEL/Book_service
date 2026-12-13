import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { AppColors } from '@/constants/colors';
import { Sizes } from '@/constants/layout';

interface IconButtonProps {
  icon: LucideIcon;
  accessibilityLabel: string;
  onPress: () => void;
  /** Small dot on the icon, e.g. unread notifications. */
  badge?: boolean;
  /** Number shown on the icon instead of the dot (hidden at 0). */
  badgeCount?: number;
}

export function IconButton({ icon: Icon, accessibilityLabel, onPress, badge, badgeCount = 0 }: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Icon size={22} color={AppColors.text} />
      {badgeCount > 0 ? (
        <View style={styles.count}>
          <AppText variant="caption" color="textOnPrimary" style={styles.countText}>
            {badgeCount > 9 ? '9+' : badgeCount}
          </AppText>
        </View>
      ) : (
        badge && <View style={styles.badge} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: Sizes.touch,
    height: Sizes.touch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  badge: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 9,
    height: 9,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: AppColors.background,
    backgroundColor: AppColors.warning,
  },
  count: {
    position: 'absolute',
    top: 6,
    right: 5,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: AppColors.background,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.error,
  },
  countText: {
    fontSize: 10,
    lineHeight: 12,
  },
});
