import type { Control } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { FormCheckbox } from '@/components/form/form-checkbox';
import { TextLink } from '@/components/ui/text-link';
import { Sizes } from '@/constants/layout';
import type { LoginForm } from '@/validation/auth.schemas';

export function LoginOptions({ control }: { control: Control<LoginForm> }) {
  return (
    <View style={styles.row}>
      <View style={styles.remember}>
        <FormCheckbox control={control} name="remember" label="Se souvenir de moi" />
      </View>
      <TextLink href="/auth/email" variant="label">
        Mot de passe oublié ?
      </TextLink>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: Sizes.touch,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    // Extra space before the submit button.
    marginBottom: 8,
  },
  remember: {
    flexShrink: 1,
  },
});
