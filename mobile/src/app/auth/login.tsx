import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { Mail } from 'lucide-react-native';
// API — import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';

import { AuthHeader } from '@/components/auth/auth-header';
import { AuthSwitchLink } from '@/components/auth/auth-switch-link';
import { FormCheckbox } from '@/components/form/form-checkbox';
import { FormPasswordField } from '@/components/form/form-password-field';
import { FormTextField } from '@/components/form/form-text-field';
import { Button } from '@/components/ui/button';
import { InfoBanner } from '@/components/ui/info-banner';
import { Screen } from '@/components/ui/screen';
import { TextLink } from '@/components/ui/text-link';
// API — import { useAuth } from '@/hooks/use-auth';
// API — import { authService } from '@/services/auth.service';
import { formScreenStyles as form } from '@/styles/screens/auth/form-screen.styles';
import { loginStyles as styles } from '@/styles/screens/auth/login.styles';
// API — import { getErrorMessage, isAccountNotActivated } from '@/utils/api-error-message';
import { loginSchema, type LoginForm } from '@/validation/auth.schemas';

type LoginParams = { email?: string; notice?: 'activated' | 'password-reset' };

const NOTICES: Record<NonNullable<LoginParams['notice']>, string> = {
  activated: 'Votre compte est activé. Connectez-vous pour continuer.',
  'password-reset': 'Mot de passe mis à jour. Connectez-vous avec le nouveau.',
};

export default function LoginScreen() {
  const params = useLocalSearchParams<LoginParams>();
  // API — const { signIn } = useAuth();
  // API — const [serverError, setServerError] = useState<string | null>(null);

  const { control, handleSubmit, formState } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: params.email ?? '', password: '', remember: true },
  });

  const onSubmit = handleSubmit(async () => {
    // API —
    // setServerError(null);
    // try {
    //   await signIn({ email, password }, { remember });
    //   router.replace('/home');
    // } catch (error) {
    //   if (isAccountNotActivated(error)) {
    //     // Send a fresh code and let the user finish the activation.
    //     await authService.resendOtp(email, 'register').catch(() => undefined);
    //     router.push({ pathname: '/auth/otp', params: { email } });
    //     return;
    //   }
    //   setServerError(getErrorMessage(error));
    // }
    router.replace('/home');
  });

  return (
    <Screen>
      <AuthHeader
        title="Bon retour parmi nous"
        subtitle="Connectez-vous pour retrouver vos rendez-vous."
        backFallback="/auth/welcome"
        backLabel="Retour à l'accueil"
      />

      {params.notice && <InfoBanner style={form.banner}>{NOTICES[params.notice]}</InfoBanner>}
      {/* API — {serverError && (
        <InfoBanner tone="error" style={form.banner}>
          {serverError}
        </InfoBanner>
      )} */}

      <View style={form.form}>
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

        <View style={styles.options}>
          <View style={styles.remember}>
            <FormCheckbox control={control} name="remember" label="Se souvenir de moi" />
          </View>
          <TextLink href="/auth/email" variant="label">
            Mot de passe oublié ?
          </TextLink>
        </View>

        <Button title="Se connecter" loading={formState.isSubmitting} onPress={() => onSubmit()} style={styles.submit} />
      </View>

      <View style={form.footer}>
        <AuthSwitchLink question="Pas encore de compte ?" action="Créer un compte" href="/auth/register" />
      </View>
    </Screen>
  );
}
