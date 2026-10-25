import { FeatureHighlights } from '@/components/onboarding/feature-highlights';
import { WelcomeActions } from '@/components/onboarding/welcome-actions';
import { WelcomeHeader } from '@/components/onboarding/welcome-header';
import { WelcomeHero } from '@/components/onboarding/welcome-hero';
import { WelcomeTitle } from '@/components/onboarding/welcome-title';
import { Screen } from '@/components/ui/screen';

export default function WelcomeScreen() {
  return (
    <Screen>
      <WelcomeHeader />
      <WelcomeHero />
      <WelcomeTitle />
      <FeatureHighlights />
      <WelcomeActions />
    </Screen>
  );
}
