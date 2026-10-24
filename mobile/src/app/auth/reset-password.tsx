import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { ShieldCheck } from 'lucide-react-native';
// API — import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { View } from 'react-native';

import { AuthHeader } from '@/components/auth/auth-header';
import { PasswordStrength } from '@/components/auth/password-strength';
import { ResendCodeButton } from '@/components/auth/resend-code-button';
import { FormPasswordField } from '@/components/form/form-password-field';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { InfoBanner } from '@/components/ui/info-banner';
import { OtpInput } from '@/components/ui/otp-input';
import { Screen } from '@/components/ui/screen';
// API — import { authService } from '@/services/auth.service';
import { formScreenStyles as form } from '@/styles/screens/auth/form-screen.styles';
// API — import { getErrorMessage } from '@/utils/api-error-message';
import { maskEmail } from '@/utils/mask';
import { resetPasswordSchema, type ResetPasswordForm } from '@/validation/auth.schemas';

/** Forgot password, step 2: e-mailed code + new password (not in the mockups, required by the API). */
export default function ResetPasswordScreen() {
  const { email = '' } = useLocalSearchParams<{ email: string }>();
  // API — const [serverError, setServerError] = useState<string | null>(null);

  const { control, handleSubmit, formState } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { code: '', newPassword: '', confirmPassword: '' },
  });
  const newPassword = useWatch({ control, name: 'newPassword' });

  const resend = async () => {
    // API —
    // setServerError(null);
    // try {
    //   await authService.resendOtp(email, 'forgot_password');
    // } catch (error) {
    //   setServerError(getErrorMessage(error));
    // }
  };

  const onSubmit = handleSubmit(async () => {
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
        subtitle={
          <>
            Saisissez le code envoyé à <AppText variant="bodyStrong">{maskEmail(email)}</AppText>, puis choisissez
            un nouveau mot de passe.
          </>
        }
        backFallback="/auth/email"
      />

      {/* API — {serverError && (
        <InfoBanner tone="error" style={form.banner}>
          {serverError}
        </InfoBanner>
      )} */}

      <View style={form.form}>
        <AppText variant="label">Code de réinitialisation</AppText>
        <Controller
          control={control}
          name="code"
          render={({ field, fieldState }) => (
            <OtpInput value={field.value} onChange={field.onChange} error={fieldState.error?.message} />
          )}
        />
        <ResendCodeButton onResend={resend} />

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
      </View>

      <View style={form.footer}>
        <Button title="Mettre à jour le mot de passe" loading={formState.isSubmitting} onPress={() => onSubmit()} />
      </View>
    </Screen>
  );
}
