import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IntroLogo } from '@/components/onboarding/intro-logo';
import { IntroProgress } from '@/components/onboarding/intro-progress';
import { AppText } from '@/components/ui/app-text';
import { IntroTiming } from '@/constants/animation';
import { APP_NAME } from '@/constants/app';
import { AppColors } from '@/constants/colors';
import { Sizes } from '@/constants/layout';

interface IntroViewProps {
  /** Time before `onSkip` is called automatically (ms), drives the progress bar. */
  duration: number;
  animate: boolean;
  onSkip: () => void;
}

/** Tap anywhere to skip. */
export function IntroView({ duration, animate, onSkip }: IntroViewProps) {
  return (
    <Pressable style={styles.root} onPress={onSkip} accessible={false}>
      <StatusBar style="light" />
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <View style={styles.content}>
          <IntroLogo animate={animate} />

          <View style={styles.brand}>
            <Animated.View entering={FadeInDown.delay(IntroTiming.titleDelay).duration(IntroTiming.fade)}>
              <AppText variant="display" color="textOnPrimary" style={styles.name} accessibilityRole="header">
                {APP_NAME}
              </AppText>
            </Animated.View>
            <Animated.View entering={FadeInDown.delay(IntroTiming.taglineDelay).duration(IntroTiming.fade)}>
              <AppText color="textOnPrimary" style={styles.tagline}>
                Vos rendez-vous, sans aucun stress.
              </AppText>
            </Animated.View>
          </View>
        </View>

        <Animated.View style={styles.footer} entering={FadeIn.delay(IntroTiming.progressDelay).duration(IntroTiming.fade)}>
          <IntroProgress duration={duration} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Passer l'introduction"
            onPress={onSkip}
            hitSlop={8}
            style={styles.skip}>
            <AppText variant="label" color="accent">
              Passer
            </AppText>
          </Pressable>
        </Animated.View>
      </SafeAreaView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: AppColors.primaryDark,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Sizes.screenPadding,
  },
  brand: {
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  name: {
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.6,
  },
  tagline: {
    textAlign: 'center',
    opacity: 0.78,
  },
  footer: {
    alignItems: 'center',
    gap: 14,
    paddingBottom: 32,
  },
  skip: {
    minHeight: Sizes.touch,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
});
