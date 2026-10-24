import { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { AppColors } from '@/constants/colors';
import { IntroTiming } from '@/constants/animation';


/** Thin bar filling up until the intro hands over to the welcome screen. */
export function IntroProgress({ duration }: { duration: number }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    const delay = Math.min(IntroTiming.progressDelay, duration / 2);
    progress.value = withDelay(delay, withTiming(1, { duration: duration - delay, easing: Easing.inOut(Easing.quad) }));
  }, [duration, progress]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  return (
    <View style={styles.track} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[styles.fill, fillStyle]} />
    </View>
  );
}


const styles = StyleSheet.create({
  track: {
    width: 120,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    backgroundColor: AppColors.onDarkTrack,
  },
  fill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: AppColors.accent,
  },
});
