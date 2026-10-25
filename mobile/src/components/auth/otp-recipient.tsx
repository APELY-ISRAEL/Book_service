import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Sizes } from '@/constants/layout';
import { maskEmail } from '@/utils/mask';

export function OtpRecipient({ email }: { email: string }) {
  return (
    <View style={styles.container}>
      <AppText variant="title" style={styles.text} numberOfLines={1}>
        {maskEmail(email)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: Sizes.touch,
    flexDirection: 'row',
    alignItems: 'center',
    // Sits right under the header subtitle it completes.
    marginTop: -12,
    marginBottom: 22,
  },
  text: {
    flexShrink: 1,
  },
});
