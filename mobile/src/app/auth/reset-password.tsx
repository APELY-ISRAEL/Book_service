import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { ShieldCheck } from 'lucide-react-native';
// API — import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { AuthHeader } from '@/components/auth/auth-header';
import { PasswordStrength } from '@/components/auth/password-strength';
import { FormPasswordField } from '@/components/form/form-password-field';
// API — import { FormBanner } from '@/components/form/form-layout';
import { FormBody, FormFooter } from '@/components/form/form-layout';
import { Button } from '@/components/ui/button';
import { InfoBanner } from '@/components/ui/info-banner';
import { Screen } from '@/components/ui/screen';
// API — import { authService } from '@/services/auth.service';
// API — import { getErrorMessage } from '@/utils/api-error-message';
import { resetPasswordSchema, type ResetPasswordForm } from '@/validation/auth.schemas';

/** Forgot password, step 3: new password, sent with the code checked on the OTP screen. */
export default function ResetPasswordScreen() {
  const { email = '', code = '' } = useLocalSearchParams<{ email: string; code: string }>();
  // API — const [serverError, setServerError] = useState<string | null>(null);

  const { control, handleSubmit, formState } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  });
  const newPassword = useWatch({ control, name: 'newPassword' });

  const onSubmit = handleSubmit(async ({ newPassword }) => {
    // API —
    // setServerError(null);
    // try {
    //   await authService.resetPassword({ email, code, newPassword });
    //   router.dismissTo({ pathname: '/auth/login', params: { email, notice: 'password-reset' } });
    // } catch (error) {
    //   setServerError(getErrorMessage(error));
    // }
    router.dismissTo({ pathname: '/auth/login', params: { email, notice: 'password-reset' } });
  });

  return (
    <Screen>
      <AuthHeader
        icon={ShieldCheck}
        title="Nouveau mot de passe"
        subtitle="Choisissez un nouveau mot de passe pour votre compte."
        backFallback="/auth/email"
      />

      {/* API — {serverError && (
        <FormBanner tone="error">
          {serverError}
        </FormBanner>
      )} */}

      <FormBody>
        <FormPasswordField
          control={control}
          name="newPassword"
          label="Nouveau mot de passe"
          placeholder="Créez un mot de passe"
          autoComplete="new-password"
          textContentType="newPassword"
        />
        <PasswordStrength password={newPassword} />

        <FormPasswordField
          control={control}
          name="confirmPassword"
          label="Confirmer le mot de passe"
          placeholder="Saisissez-le à nouveau"
          autoComplete="new-password"
          textContentType="newPassword"
        />

        <InfoBanner tone="outline">Par sécurité, vous serez déconnecté de tous vos appareils.</InfoBanner>
      </FormBody>

      <FormFooter>
        <Button title="Mettre à jour le mot de passe" loading={formState.isSubmitting} onPress={() => onSubmit()} />
      </FormFooter>
    </Screen>
  );
}
