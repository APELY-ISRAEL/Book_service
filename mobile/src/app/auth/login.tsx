import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { Mail } from 'lucide-react-native';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { AuthHeader } from '@/components/auth/auth-header';
import { AuthSwitchLink } from '@/components/auth/auth-switch-link';
import { LoginOptions } from '@/components/auth/login-options';
import { SocialLogin } from '@/components/auth/social-login';
import { FormBanner, FormBody, FormFooter } from '@/components/form/form-layout';
import { FormPasswordField } from '@/components/form/form-password-field';
import { FormTextField } from '@/components/form/form-text-field';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { useAuth } from '@/hooks/use-auth';
import { showSuccess } from '@/lib/flash/flash';
import { authService } from '@/services/auth.service';
import { getErrorMessage, isAccountNotActivated } from '@/utils/api-error-message';
import { loginSchema, type LoginForm } from '@/validation/auth.schemas';

type LoginParams = { email?: string; notice?: 'activated' | 'password-reset' };

const NOTICES: Record<NonNullable<LoginParams['notice']>, string> = {
  activated: 'Votre compte est activé. Connectez-vous pour continuer.',
  'password-reset': 'Mot de passe mis à jour. Connectez-vous avec le nouveau.',
};

export default function LoginScreen() {
  const params = useLocalSearchParams<LoginParams>();
  const { signIn } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const { control, handleSubmit, formState } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: params.email ?? '', password: '', remember: true },
  });

  const onSubmit = handleSubmit(async ({ email, password, remember }) => {
    setServerError(null);
    try {
      await signIn({ email, password }, { remember });
      showSuccess('Connexion réussie', 'Bienvenue sur Sérénité RDV.');
      router.replace('/client/explore');
    } catch (error) {
      if (isAccountNotActivated(error)) {
        // Send a fresh code and let the user finish the activation.
        await authService.resendOtp(email, 'register').catch(() => undefined);
        router.push({ pathname: '/auth/otp', params: { email } });
        return;
      }
      setServerError(getErrorMessage(error));
    }
  });

  return (
    <Screen>
      <AuthHeader
        title="Bon retour parmi nous"
        subtitle="Connectez-vous pour retrouver vos rendez-vous."
        backFallback="/auth/welcome"
        backLabel="Retour à l'accueil"
      />

      {params.notice && <FormBanner>{NOTICES[params.notice]}</FormBanner>}
      {serverError && (
        <FormBanner tone="error">
          {serverError}
        </FormBanner>
      )}

      <FormBody>
        <FormTextField
          control={control}
          name="email"
          label="E-mail"
          icon={Mail}
          placeholder="prenom.nom@exemple.fr"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="username"
          returnKeyType="next"
        />
        <FormPasswordField
          control={control}
          name="password"
          label="Mot de passe"
          placeholder="Votre mot de passe"
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={() => onSubmit()}
        />

        <LoginOptions control={control} />

        <Button title="Se connecter" loading={formState.isSubmitting} onPress={() => onSubmit()} />

        <SocialLogin />
      </FormBody>

      <FormFooter>
        <AuthSwitchLink question="Pas encore de compte ?" action="Créer un compte" href="/auth/register" />
      </FormFooter>
    </Screen>
  );
}
