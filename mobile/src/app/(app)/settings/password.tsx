import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { KeyRound } from 'lucide-react-native';
import { useForm, useWatch } from 'react-hook-form';
import { Alert } from 'react-native';

import { AuthHeader } from '@/components/auth/auth-header';
import { PasswordStrength } from '@/components/auth/password-strength';
import { FormBody, FormFooter } from '@/components/form/form-layout';
import { FormPasswordField } from '@/components/form/form-password-field';
import { Button } from '@/components/ui/button';
import { InfoBanner } from '@/components/ui/info-banner';
import { Screen } from '@/components/ui/screen';
// API — PATCH /me/password { currentPassword, newPassword }.
import { changePasswordSchema, type ChangePasswordForm } from '@/validation/account.schemas';

export default function ChangePasswordScreen() {
  const { control, handleSubmit, formState } = useForm<ChangePasswordForm>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });
  const newPassword = useWatch({ control, name: 'newPassword' });

  const onSubmit = handleSubmit(async () => {
    // API — await userService.changePassword({ currentPassword, newPassword });
    Alert.alert('Mot de passe modifié', 'Utilisez-le dès votre prochaine connexion.');
    router.back();
  });

  return (
    <Screen>
      <AuthHeader
        icon={KeyRound}
        title="Mot de passe"
        subtitle="Saisissez votre mot de passe actuel, puis choisissez-en un nouveau."
        backFallback="/settings"
        backLabel="Retour aux paramètres"
      />

      <FormBody>
        <FormPasswordField
          control={control}
          name="currentPassword"
          label="Mot de passe actuel"
          autoComplete="current-password"
          textContentType="password"
        />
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
        <InfoBanner tone="outline">Par sécurité, vous serez déconnecté de vos autres appareils.</InfoBanner>
      </FormBody>

      <FormFooter>
        <Button title="Mettre à jour le mot de passe" loading={formState.isSubmitting} onPress={() => onSubmit()} />
      </FormFooter>
    </Screen>
  );
}
