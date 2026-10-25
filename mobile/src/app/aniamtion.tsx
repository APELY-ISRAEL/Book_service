import { router } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

import { IntroView } from '@/components/onboarding/intro-view';
import { IntroTiming } from '@/constants/animation';

/** Intro shown at every launch, before the welcome screen. */
export default function IntroScreen() {
  const reduceMotion = useReducedMotion();
  const duration = reduceMotion ? IntroTiming.totalReducedMotion : IntroTiming.total;
  const done = useRef(false);

  const goToWelcome = useCallback(() => {
    if (done.current) return;
    done.current = true;
    router.replace('/auth/welcome');
  }, []);

  useEffect(() => {
    const id = setTimeout(goToWelcome, duration);
    return () => clearTimeout(id);
  }, [duration, goToWelcome]);

  return <IntroView duration={duration} animate={!reduceMotion} onSkip={goToWelcome} />;
}
