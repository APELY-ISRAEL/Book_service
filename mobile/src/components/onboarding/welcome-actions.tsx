import { router } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { TextLink } from '@/components/ui/text-link';

export function WelcomeActions() {
  return (
    <View style={styles.actions}>
      <Button title="Commencer l'expérience" iconRight={ArrowRight} onPress={() => router.push('/auth/register')} />
      <View style={styles.loginRow}>
        <AppText color="textMuted">J&apos;ai déjà un compte ·</AppText>
        <TextLink href="/auth/login">Se connecter</TextLink>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: {
    // Pinned to the bottom of the screen (see `Screen`).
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
