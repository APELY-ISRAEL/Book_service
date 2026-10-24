import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { ArrowLeft, ArrowRight, KeyRound, Mail } from 'lucide-react-native';
// API — import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';

import { AuthHeader } from '@/components/auth/auth-header';
import { FormTextField } from '@/components/form/form-text-field';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { InfoBanner } from '@/components/ui/info-banner';
import { Screen } from '@/components/ui/screen';
// API — import { authService } from '@/services/auth.service';
import { formScreenStyles as form } from '@/styles/screens/auth/form-screen.styles';
// API — import { getErrorMessage } from '@/utils/api-error-message';
import { forgotPasswordSchema, type ForgotPasswordForm } from '@/validation/auth.schemas';

/** Forgot password, step 1: ask the API to e-mail a reset code. */
export default function ForgotPasswordEmailScreen() {
  // API — const [serverError, setServerError] = useState<string | null>(null);

  const { control, handleSubmit, formState } = useForm<ForgotPasswordForm>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    // API —
    // setServerError(null);
    // try {
    //   // Always succeeds for an unknown address too: the API does not reveal accounts.
    //   await authService.forgotPassword(email);
    //   router.push({ pathname: '/auth/reset-password', params: { email } });
    // } catch (error) {
    //   setServerError(getErrorMessage(error));
    // }
    router.push({ pathname: '/auth/reset-password', params: { email } });
  });

  return (
    <Screen>
      <AuthHeader
        icon={KeyRound}
        title="Mot de passe oublié ?"
        subtitle="Pas de souci. Indiquez votre adresse e-mail pour recevoir un code de réinitialisation."
        backFallback="/auth/login"
        backLabel="Retour à la connexion"
      />

      {/* API — {serverError && (
        <InfoBanner tone="error" style={form.banner}>
          {serverError}
        </InfoBanner>
      )} */}

      <View style={form.form}>
        <FormTextField
          control={control}
          name="email"
          label="Adresse e-mail"
          icon={Mail}
          placeholder="prenom.nom@exemple.fr"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="send"
          onSubmitEditing={() => onSubmit()}
        />

        <InfoBanner tone="outline">
          Rien reçu au bout de quelques minutes ? Pensez à vérifier votre dossier de{' '}
          <AppText variant="label">courriers indésirables</AppText> avant de renouveler la demande.
        </InfoBanner>
      </View>

      <View style={form.footer}>
        <Button
          title="Recevoir le code par e-mail"
          iconRight={ArrowRight}
          loading={formState.isSubmitting}
          onPress={() => onSubmit()}
        />
        <Button variant="ghost" title="Retour à la connexion" iconLeft={ArrowLeft} onPress={() => router.back()} />
      </View>
    </Screen>
  );
}
