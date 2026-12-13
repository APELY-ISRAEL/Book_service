import { BellRing, X } from 'lucide-react-native';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { AppColors, Shadows } from '@/constants/colors';
import { Radius } from '@/constants/layout';
import type { AppNotification } from '@/types/notification';

const VISIBLE_MS = 6_000;

interface NotificationToastProps {
  notification: AppNotification | null;
  onPress: () => void;
  onDismiss: () => void;
}

/** Banner on top of the screen for a notification that just arrived. */
export function NotificationToast({ notification, onPress, onDismiss }: NotificationToastProps) {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!notification) return;
    const id = setTimeout(onDismiss, VISIBLE_MS);
    return () => clearTimeout(id);
  }, [notification, onDismiss]);

  if (!notification) return null;

  return (
    <View pointerEvents="box-none" style={[styles.wrapper, { top: insets.top + 8 }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Nouvelle notification. ${notification.title}. ${notification.message}`}
        accessibilityLiveRegion="polite"
        onPress={onPress}
        style={({ pressed }) => [styles.toast, pressed && styles.pressed]}>
        <View style={styles.icon}>
          <BellRing size={18} color={AppColors.textOnPrimary} />
        </View>
        <View style={styles.body}>
          <AppText variant="label" color="textOnPrimary" numberOfLines={1}>
            {notification.title}
          </AppText>
          <AppText variant="small" color="textOnPrimary" numberOfLines={2} style={styles.message}>
            {notification.message}
          </AppText>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Fermer" hitSlop={10} onPress={onDismiss}>
          <X size={18} color={AppColors.textOnPrimary} />
        </Pressable>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 12,
    right: 12,
    alignItems: 'center',
  },
  toast: {
    width: '100%',
    maxWidth: 480,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: Radius.lg,
    backgroundColor: AppColors.primaryDark,
    boxShadow: Shadows.floating,
  },
  pressed: {
    opacity: 0.85,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.primary,
  },
  body: {
    flex: 1,
  },
  message: {
    opacity: 0.85,
  },
});
