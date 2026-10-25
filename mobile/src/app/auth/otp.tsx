import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { MailCheck } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { AuthHeader } from '@/components/auth/auth-header';
import { OtpExpiryNotice } from '@/components/auth/otp-expiry-notice';
import { OtpRecipient } from '@/components/auth/otp-recipient';
import { OtpResend } from '@/components/auth/otp-resend';
import { FormBanner, FormFooter } from '@/components/form/form-layout';
import { Button } from '@/components/ui/button';
import { OtpInput } from '@/components/ui/otp-input';
import { Screen } from '@/components/ui/screen';
// API — import { authService } from '@/services/auth.service';
// API — import { getErrorMessage } from '@/utils/api-error-message';
import { otpSchema, type OtpForm } from '@/validation/auth.schemas';

/**
 * 6-digit code e-mailed by the API, for two purposes:
 * - `register` (default): activates the account after signup;
 * - `reset`: forgot password, the code is passed on to the new password screen.
 */
export default function OtpScreen() {
  const { email = '', purpose = 'register' } = useLocalSearchParams<{ email: string; purpose?: 'register' | 'reset' }>();
  const isReset = purpose === 'reset';
  // API — const [serverError, setServerError] = useState<string | null>(null);
  const [resent, setResent] = useState(false);

  const { control, handleSubmit, formState } = useForm<OtpForm>({
    resolver: zodResolver(otpSchema),
    defaultValues: { code: '' },
  });

  const onSubmit = handleSubmit(async ({ code }) => {
    // The API has no route to check a reset code alone: it is sent with the new password.
    if (isReset) {
      router.push({ pathname: '/auth/reset-password', params: { email, code } });
      return;
    }
    // API —
    // setServerError(null);
    // try {
    //   await authService.activateAccount(email, code);
    //   router.replace({ pathname: '/auth/login', params: { email, notice: 'activated' } });
    // } catch (error) {
    //   setServerError(getErrorMessage(error));
    // }
    router.replace({ pathname: '/auth/login', params: { email, notice: 'activated' } });
  });

  const resend = async () => {
    // API —
    // setServerError(null);
    // try {
    //   await authService.resendOtp(email, isReset ? 'forgot_password' : 'register');
    //   setResent(true);
    // } catch (error) {
    //   setServerError(getErrorMessage(error));
    // }
    setResent(true);
  };

  return (
    <Screen>
      <AuthHeader
        icon={MailCheck}
        title={isReset ? 'Code de réinitialisation' : 'Vérifiez votre e-mail'}
        subtitle="Nous avons envoyé un code à 6 chiffres à l'adresse suivante :"
        backFallback={isReset ? '/auth/email' : '/auth/register'}
        backLabel={isReset ? 'Retour' : 'Retour à la création de compte'}
      />

      <OtpRecipient email={email} />

      {/* API — {serverError && (
        <FormBanner tone="error">
          {serverError}
        </FormBanner>
      )} */}
      {resent && <FormBanner>Un nouveau code vient de vous être envoyé.</FormBanner>}

      <Controller
        control={control}
        name="code"
        render={({ field, fieldState }) => (
          <OtpInput
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
            onComplete={() => onSubmit()}
          />
        )}
      />

      <OtpResend onResend={resend} />
      <OtpExpiryNotice />

      <FormFooter>
        <Button title="Vérifier le code" loading={formState.isSubmitting} onPress={() => onSubmit()} />
      </FormFooter>
    </Screen>
  );
}
