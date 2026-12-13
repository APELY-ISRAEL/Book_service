import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Mail } from 'lucide-react-native';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { AuthHeader } from '@/components/auth/auth-header';
import { AuthSwitchLink } from '@/components/auth/auth-switch-link';
import { PasswordStrength } from '@/components/auth/password-strength';
import { SocialLogin } from '@/components/auth/social-login';
import { TermsCheckbox } from '@/components/auth/terms-checkbox';
import { FormBanner, FormBody, FormFooter, FormRow } from '@/components/form/form-layout';
import { FormPasswordField } from '@/components/form/form-password-field';
import { FormPhoneField } from '@/components/form/form-phone-field';
import { FormTextField } from '@/components/form/form-text-field';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { useAuth } from '@/hooks/use-auth';
import { authService } from '@/services/auth.service';
import { getErrorMessage } from '@/utils/api-error-message';
import { toE164 } from '@/utils/phone';
import { registerSchema, type RegisterForm } from '@/validation/auth.schemas';

export default function RegisterScreen() {
  const { markOnboarded } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const { control, handleSubmit, formState } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phoneCountry: 'FR',
      phone: '',
      password: '',
      confirmPassword: '',
      acceptReminders: true,
      acceptTerms: false,
    },
  });
  const password = useWatch({ control, name: 'password' });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await authService.signup({
        role: 'CLIENT', // the mobile app is for clients only, owners use the web app
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        phone: toE164(values.phone, values.phoneCountry),
        password: values.password,
      });
      // From now on the app opens on the login screen instead of the welcome one.
      await markOnboarded();
      router.push({ pathname: '/auth/otp', params: { email: values.email } });
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  });

  return (
    <Screen>
      <AuthHeader
        title="Créer votre compte"
        subtitle="Quelques informations suffisent pour réserver en toute sérénité."
        backFallback="/auth/welcome"
        backLabel="Retour à l'accueil"
      />

      {serverError && (
        <FormBanner tone="error">
          {serverError}
        </FormBanner>
      )}

      <FormBody>
        <FormRow>
          <FormTextField
            control={control}
            name="firstName"
            label="Prénom"
            placeholder="Entrer votre prénom"
            autoComplete="given-name"
            textContentType="givenName"
          />
          <FormTextField
            control={control}
            name="lastName"
            label="Nom"
            placeholder="Entrer votre nom"
            autoComplete="family-name"
            textContentType="familyName"
          />
        </FormRow>

        <FormTextField
          control={control}
          name="email"
          label="E-mail"
          icon={Mail}
          placeholder="prenom.nom@exemple.fr"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
        />

        <FormPhoneField
          control={control}
          name="phone"
          countryName="phoneCountry"
          label="Numéro de portable"
          hint="Utilisé pour vos rappels la veille de chaque rendez-vous."
        />

        <FormPasswordField
          control={control}
          name="password"
          label="Mot de passe"
          placeholder="Créez un mot de passe"
          autoComplete="new-password"
          textContentType="newPassword"
        />

        <FormPasswordField
          control={control}
          name="confirmPassword"
          label="Confirmer le mot de passe"
          placeholder="Confirmez votre mot de passe"
          textContentType="newPassword"
        />

        <PasswordStrength password={password} />

        <TermsCheckbox control={control} />
      </FormBody>

      <FormFooter>
        <Button title="Créer mon compte" loading={formState.isSubmitting} onPress={() => onSubmit()} />
        <SocialLogin />
        <AuthSwitchLink question="Déjà un compte ?" action="Se connecter" href="/auth/login" />
      </FormFooter>
    </Screen>
  );
}
