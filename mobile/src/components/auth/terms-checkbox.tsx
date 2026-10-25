import type { Control } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { FormCheckbox } from '@/components/form/form-checkbox';
import { AppText } from '@/components/ui/app-text';
import type { RegisterForm } from '@/validation/auth.schemas';

const LABEL = (
  <AppText variant="small">
    J&apos;ai lu et j&apos;accepte les{' '}
    <AppText variant="label" color="link">
      CGU
    </AppText>{' '}
    et la{' '}
    <AppText variant="label" color="link">
      politique de confidentialité
    </AppText>
    .
  </AppText>
);

export function TermsCheckbox({ control }: { control: Control<RegisterForm> }) {
  return (
    <View style={styles.container}>
      <FormCheckbox control={control} name="acceptTerms" label={LABEL} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 4,
  },
});
