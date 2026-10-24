import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Mail } from 'lucide-react-native';
// API — import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { View } from 'react-native';

import { AuthHeader } from '@/components/auth/auth-header';
import { AuthSwitchLink } from '@/components/auth/auth-switch-link';
import { PasswordStrength } from '@/components/auth/password-strength';
import { RolePicker } from '@/components/auth/role-picker';
import { FormCheckbox } from '@/components/form/form-checkbox';
import { FormPasswordField } from '@/components/form/form-password-field';
import { FormPhoneField } from '@/components/form/form-phone-field';
import { FormTextField } from '@/components/form/form-text-field';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
// API — import { InfoBanner } from '@/components/ui/info-banner';
import { Screen } from '@/components/ui/screen';
import { DEFAULT_COUNTRY } from '@/constants/countries';
// API — import { authService } from '@/services/auth.service';
import { formScreenStyles as form } from '@/styles/screens/auth/form-screen.styles';
import { registerStyles as styles } from '@/styles/screens/auth/register.styles';
// API — import { getErrorMessage } from '@/utils/api-error-message';
// API — import { toE164 } from '@/utils/phone';
import { registerSchema, type RegisterForm } from '@/validation/auth.schemas';


const TERMS_LABEL = (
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

export default function RegisterScreen() {
  // API — const [serverError, setServerError] = useState<string | null>(null);

  const { control, handleSubmit, formState } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'CLIENT',
      firstName: '',
      lastName: '',
      email: '',
      dialCode: DEFAULT_COUNTRY.dial,
      phone: '',
      password: '',
      confirmPassword: '',
      acceptReminders: true,
      acceptTerms: false,
    },
  });
  const password = useWatch({ control, name: 'password' });

  const onSubmit = handleSubmit(async (values) => {
    // API —
    // setServerError(null);
    // try {
    //   await authService.signup({
    //     role: values.role,
    //     firstName: values.firstName,
    //     lastName: values.lastName,
    //     email: values.email,
    //     phone: toE164(values.dialCode, values.phone),
    //     password: values.password,
    //   });
    //   router.push({ pathname: '/auth/otp', params: { email: values.email } });
    // } catch (error) {
    //   setServerError(getErrorMessage(error));
    // }
    router.push({ pathname: '/auth/otp', params: { email: values.email } });
  });

  return (
    <Screen>
      <AuthHeader
        title="Créer votre compte"
        subtitle="Quelques informations suffisent pour réserver en toute sérénité."
        backFallback="/auth/welcome"
        backLabel="Retour à l'accueil"
      />

      {/* API — {serverError && (
        <InfoBanner tone="error" style={form.banner}>
          {serverError}
        </InfoBanner>
      )} */}

      <View style={form.form}>
        <Controller
          control={control}
          name="role"
          render={({ field }) => <RolePicker value={field.value} onChange={field.onChange} />}
        />

        <View style={form.row}>
          <View style={form.half}>
            <FormTextField
              control={control}
              name="firstName"
              label="Prénom"
              placeholder="Entrer votre prénom"
              autoComplete="given-name"
              textContentType="givenName"
            />
          </View>
          <View style={form.half}>
            <FormTextField
              control={control}
              name="lastName"
              label="Nom"
              placeholder="Entrer votre nom"
              autoComplete="family-name"
              textContentType="familyName"
            />
          </View>
        </View>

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
          dialCodeName="dialCode"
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
        <PasswordStrength password={password} />

        <View style={styles.consents}>
          <FormCheckbox
            control={control}
            name="acceptReminders"
            label="J'accepte de recevoir des rappels de rendez-vous par SMS et par e-mail, la veille."
          />
          <FormCheckbox control={control} name="acceptTerms" label={TERMS_LABEL} />
        </View>
      </View>

      <View style={form.footer}>
        <Button title="Créer mon compte" loading={formState.isSubmitting} onPress={() => onSubmit()} />
        <AuthSwitchLink question="Déjà un compte ?" action="Se connecter" href="/auth/login" />
      </View>
    </Screen>
  );
}
