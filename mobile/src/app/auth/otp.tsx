import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { MailCheck, ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';

import { AuthHeader } from '@/components/auth/auth-header';
import { ResendCodeButton } from '@/components/auth/resend-code-button';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { InfoBanner } from '@/components/ui/info-banner';
import { OtpInput } from '@/components/ui/otp-input';
import { Screen } from '@/components/ui/screen';
import { OTP_TTL_MINUTES } from '@/constants/app';
// API — import { authService } from '@/services/auth.service';
import { formScreenStyles as form } from '@/styles/screens/auth/form-screen.styles';
import { otpStyles as styles } from '@/styles/screens/auth/otp.styles';
// API — import { getErrorMessage } from '@/utils/api-error-message';
import { maskEmail } from '@/utils/mask';
import { otpSchema, type OtpForm } from '@/validation/auth.schemas';

/** Account activation: the API e-mails a 6-digit code after signup. */
export default function OtpScreen() {
  const { email = '' } = useLocalSearchParams<{ email: string }>();
  // API — const [serverError, setServerError] = useState<string | null>(null);
  const [resent, setResent] = useState(false);

  const { control, handleSubmit, formState } = useForm<OtpForm>({
    resolver: zodResolver(otpSchema),
    defaultValues: { code: '' },
  });

  const onSubmit = handleSubmit(async () => {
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
    //   await authService.resendOtp(email, 'register');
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
        title="Vérifiez votre e-mail"
        subtitle="Nous avons envoyé un code à 6 chiffres à l'adresse suivante :"
        backFallback="/auth/register"
        backLabel="Retour à la création de compte"
      />

      <View style={styles.recipient}>
        <AppText variant="title" style={styles.recipientText} numberOfLines={1}>
          {maskEmail(email)}
        </AppText>
        <Pressable accessibilityRole="button" hitSlop={8} onPress={() => router.back()}>
          <AppText variant="label" color="link">
            Modifier
          </AppText>
        </Pressable>
      </View>

      {/* API — {serverError && (
        <InfoBanner tone="error" style={form.banner}>
          {serverError}
        </InfoBanner>
      )} */}
      {resent && <InfoBanner style={form.banner}>Un nouveau code vient de vous être envoyé.</InfoBanner>}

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

      <View style={styles.resend}>
        <AppText variant="small" color="textMuted">
          Vous n&apos;avez rien reçu ? Pensez à vérifier vos courriers indésirables.
        </AppText>
        <ResendCodeButton onResend={resend} />
      </View>

      <InfoBanner icon={ShieldCheck} style={styles.notice}>
        Pour votre sécurité, ce code expire au bout de{' '}
        <AppText variant="label">{OTP_TTL_MINUTES} minutes</AppText>. Ne le communiquez à personne.
      </InfoBanner>

      <View style={form.footer}>
        <Button title="Vérifier le code" loading={formState.isSubmitting} onPress={() => onSubmit()} />
      </View>
    </Screen>
  );
}
