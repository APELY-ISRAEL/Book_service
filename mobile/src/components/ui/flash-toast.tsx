import { CircleCheck, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppColors, Shadows } from '@/constants/colors';
import { Radius } from '@/constants/layout';
import { hideFlash, subscribeFlash, type FlashMessage } from '@/lib/flash/flash';

import { AppText } from './app-text';

const VISIBLE_MS = 3_500;

/** Green banner on top of the screen, fed by `showSuccess()`. */
export function FlashToast() {
  const insets = useSafeAreaInsets();
  const [flash, setFlash] = useState<FlashMessage | null>(null);

  useEffect(() => subscribeFlash(setFlash), []);

  useEffect(() => {
    if (!flash) return;
    const id = setTimeout(hideFlash, VISIBLE_MS);
    return () => clearTimeout(id);
  }, [flash]);

  if (!flash) return null;

  return (
    <View pointerEvents="box-none" style={[styles.wrapper, { top: insets.top + 8 }]}>
      <Animated.View key={flash.id} entering={FadeInUp} exiting={FadeOutUp} style={styles.toast} accessibilityLiveRegion="polite" accessibilityRole="alert">
        <CircleCheck size={22} color={AppColors.textOnPrimary} />
        <View style={styles.body}>
          <AppText variant="label" color="textOnPrimary">
            {flash.title}
          </AppText>
          {flash.message && (
            <AppText variant="small" color="textOnPrimary" style={styles.message}>
              {flash.message}
            </AppText>
          )}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Fermer" hitSlop={10} onPress={hideFlash}>
          <X size={18} color={AppColors.textOnPrimary} />
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 12,
    right: 12,
    alignItems: 'center',
    zIndex: 10,
  },
  toast: {
    width: '100%',
    maxWidth: 480,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: Radius.lg,
    backgroundColor: AppColors.success,
    boxShadow: Shadows.floating,
  },
  body: {
    flex: 1,
  },
  message: {
    opacity: 0.9,
  },
});
