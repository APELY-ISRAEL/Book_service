import { StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/app-text';

export function WelcomeTitle() {
  return (
    <>
      <AppText variant="display" style={styles.title}>
        Vos rendez-vous,{'\n'}sans aucun stress.
      </AppText>
      <AppText color="textMuted" style={styles.subtitle}>
        Coiffure, coaching, espaces d&apos;étude : réservez en quelques secondes, au bon moment.
      </AppText>
    </>
  );
}

const styles = StyleSheet.create({
  title: {
    marginTop: 24,
  },
  subtitle: {
    marginTop: 8,
  },
});
