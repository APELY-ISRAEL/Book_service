import { router } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

import { IntroView } from '@/components/onboarding/intro-view';
import { IntroTiming } from '@/constants/animation';
import { useAuth } from '@/hooks/use-auth';

/**
 * Intro shown at every launch, then:
 * - signed in → the app;
 * - account already created on this device → login;
 * - first time → the welcome screen (shown until an account is created).
 */
export default function IntroScreen() {
  const { isAuthenticated, hasOnboarded } = useAuth();
  const reduceMotion = useReducedMotion();
  const duration = reduceMotion ? IntroTiming.totalReducedMotion : IntroTiming.total;
  const done = useRef(false);

  const goNext = useCallback(() => {
    if (done.current) return;
    done.current = true;
    if (isAuthenticated) router.replace('/client/explore');
    else if (hasOnboarded) router.replace('/auth/login');
    else router.replace('/auth/welcome');
  }, [isAuthenticated, hasOnboarded]);

  useEffect(() => {
    const id = setTimeout(goNext, duration);
    return () => clearTimeout(id);
  }, [duration, goNext]);

  return <IntroView duration={duration} animate={!reduceMotion} onSkip={goNext} />;
}
