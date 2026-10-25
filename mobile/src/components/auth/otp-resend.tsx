import { StyleSheet, View } from 'react-native';

import { ResendCodeButton } from '@/components/auth/resend-code-button';
import { AppText } from '@/components/ui/app-text';

export function OtpResend({ onResend }: { onResend: () => Promise<unknown> }) {
  return (
    <View style={styles.container}>
      <AppText variant="small" color="textMuted">
        Vous n&apos;avez rien reçu ? Pensez à vérifier vos courriers indésirables.
      </AppText>
      <ResendCodeButton onResend={onResend} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 24,
    gap: 8,
  },
});
