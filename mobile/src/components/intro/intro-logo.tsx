import { CalendarDays, Check } from 'lucide-react-native';
import { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { AppColors, Shadows } from '@/constants/colors';
import { IntroTiming } from '@/constants/animation';

const RING_COUNT = 3;

/** One of the concentric rings expanding from the logo, like a ripple. */
function PulseRing({ index, animate }: { index: number; animate: boolean }) {
  const progress = useSharedValue(animate ? 0 : 0.5);

  useEffect(() => {
    if (!animate) return;
    const offset = (IntroTiming.ringPeriod / RING_COUNT) * index;
    progress.value = withDelay(
      offset,
      withRepeat(withTiming(1, { duration: IntroTiming.ringPeriod, easing: Easing.out(Easing.quad) }), -1, false),
    );
  }, [animate, index, progress]);

  const style = useAnimatedStyle(() => ({
    opacity: 0.35 * (1 - progress.value),
    transform: [{ scale: 0.7 + progress.value * 1.3 }],
  }));

  return <Animated.View style={[styles.ring, style]} />;
}

/** Logo popping in, then a check mark "confirming" the booking. */
export function IntroLogo({ animate }: { animate: boolean }) {
  const logo = useSharedValue(animate ? 0 : 1);
  const check = useSharedValue(animate ? 0 : 1);

  useEffect(() => {
    if (!animate) return;
    logo.value = withDelay(IntroTiming.logoDelay, withSpring(1, { damping: 12, stiffness: 140 }));
    check.value = withDelay(
      IntroTiming.titleDelay,
      withSequence(withTiming(1.25, { duration: 180 }), withSpring(1, { damping: 8, stiffness: 180 })),
    );
  }, [animate, logo, check]);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: Math.min(logo.value, 1),
    transform: [{ scale: 0.4 + logo.value * 0.6 }, { rotate: `${(1 - logo.value) * -12}deg` }],
  }));

  const checkStyle = useAnimatedStyle(() => ({
    opacity: Math.min(check.value, 1),
    transform: [{ scale: check.value }],
  }));

  return (
    <View style={styles.stage}>
      <View style={styles.rings} pointerEvents="none">
        {Array.from({ length: RING_COUNT }, (_, i) => (
          <PulseRing key={i} index={i} animate={animate} />
        ))}
      </View>
      <Animated.View style={[styles.mark, logoStyle]}>
        <CalendarDays size={46} strokeWidth={1.8} color={AppColors.primary} />
        <Animated.View style={[styles.check, checkStyle]}>
          <Check size={16} strokeWidth={3.2} color={AppColors.primaryDark} />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    width: 280,
    height: 280,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rings: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 1.5,
    borderColor: AppColors.textOnPrimary,
  },
  mark: {
    width: 96,
    height: 96,
    borderRadius: 30,
    backgroundColor: AppColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: Shadows.logo,
  },
  check: {
    position: 'absolute',
    right: -6,
    bottom: -6,
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: AppColors.primaryDark,
    backgroundColor: AppColors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
