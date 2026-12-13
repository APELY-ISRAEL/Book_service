import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { PasswordStrength } from '@/components/auth/password-strength';
import { FormBanner, FormBody } from '@/components/form/form-layout';
import { FormPasswordField } from '@/components/form/form-password-field';
import { Button } from '@/components/ui/button';
import { InfoBanner } from '@/components/ui/info-banner';
import { useAuth } from '@/hooks/use-auth';
import { userService } from '@/services/user.service';
import { getErrorMessage } from '@/utils/api-error-message';
import { changePasswordSchema, type ChangePasswordForm as ChangePasswordValues } from '@/validation/account.schemas';

const EMPTY: ChangePasswordValues = { currentPassword: '', newPassword: '', confirmPassword: '' };

/** « Mot de passe » tab of the profile: `PATCH /me/password`. */
export function ChangePasswordForm() {
  const { reauthenticate, signOut } = useAuth();
  const [saved, setSaved] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const { control, handleSubmit, formState, reset, setError } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: EMPTY,
  });
  const newPassword = useWatch({ control, name: 'newPassword' });

  const onSubmit = handleSubmit(async ({ currentPassword, newPassword }) => {
    setServerError(null);
    setSaved(false);
    try {
      await userService.changePassword({ currentPassword, newPassword });
    } catch (error) {
      const message = getErrorMessage(error);
      if (message === 'Mot de passe actuel incorrect.') setError('currentPassword', { message });
      else setServerError(message);
      return;
    }

    // Every session was revoked by the API, this one included: open a new one.
    try {
      await reauthenticate(newPassword);
      reset(EMPTY);
      setSaved(true);
    } catch {
      await signOut();
      router.replace({ pathname: '/auth/login', params: { notice: 'password-reset' } });
    }
  });

  return (
    <FormBody>
      {saved && <FormBanner>Mot de passe mis à jour. Vos autres appareils ont été déconnectés.</FormBanner>}
      {serverError && <FormBanner tone="error">{serverError}</FormBanner>}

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

      <InfoBanner tone="outline" icon={ShieldCheck}>
        Par sécurité, vous serez déconnecté de vos autres appareils.
      </InfoBanner>

      <Button title="Mettre à jour le mot de passe" loading={formState.isSubmitting} onPress={() => onSubmit()} />
    </FormBody>
  );
}
