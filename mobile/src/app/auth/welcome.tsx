import { router } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { View, StyleSheet } from 'react-native';

import { BrandLogo } from '@/components/auth/brand-logo';
import { FeatureHighlights } from '@/components/auth/feature-highlights';
import { WelcomeHero } from '@/components/auth/welcome-hero';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { TextLink } from '@/components/ui/text-link';
import { Sizes } from '@/constants/layout';


export default function WelcomeScreen() {
  return (
    <Screen>
      <View style={styles.header}>
        <BrandLogo />
      </View>

      <WelcomeHero />

      <AppText variant="display" style={styles.title}>
        Vos rendez-vous,{'\n'}sans aucun stress.
      </AppText>
      <AppText color="textMuted" style={styles.subtitle}>
        Coiffure, coaching, espaces d&apos;étude : réservez en quelques secondes, au bon moment.
      </AppText>

      <View style={styles.features}>
        <FeatureHighlights />
      </View>

      <View style={styles.actions}>
        <Button title="Commencer l'expérience" iconRight={ArrowRight} onPress={() => router.push('/auth/register')} />
        <View style={styles.loginRow}>
          <AppText color="textMuted">J&apos;ai déjà un compte ·</AppText>
          <TextLink href="/auth/login">Se connecter</TextLink>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    height: Sizes.touch,
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    marginTop: 24,
  },
  subtitle: {
    marginTop: 8,
  },
  features: {
    marginTop: 20,
    marginBottom: 24,
  },
  actions: {
    marginTop: 'auto',
    gap: 4,
  },
  loginRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
});
