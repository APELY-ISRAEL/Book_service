import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, MapPin } from 'lucide-react-native';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { FormBanner, FormBody, FormRow } from '@/components/form/form-layout';
import { FormPhoneField } from '@/components/form/form-phone-field';
import { FormTextField } from '@/components/form/form-text-field';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { useAuth } from '@/hooks/use-auth';
import { userService } from '@/services/user.service';
import type { UserProfile } from '@/types/auth';
import { getErrorMessage } from '@/utils/api-error-message';
import { fromE164, toE164 } from '@/utils/phone';
import { profileSchema, type ProfileForm } from '@/validation/account.schemas';

function toFormValues(user: UserProfile): ProfileForm {
  const { country, national } = fromE164(user.phone);
  return {
    firstName: user.firstName,
    lastName: user.lastName,
    phoneCountry: country,
    phone: national,
    city: user.city ?? '',
  };
}

/** « Informations » tab of the profile: `PATCH /me`. */
export function ProfileInfoForm({ user }: { user: UserProfile }) {
  const { updateUser } = useAuth();
  const [saved, setSaved] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const { control, handleSubmit, formState, reset } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: toFormValues(user),
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    setSaved(false);
    try {
      const updated = await userService.updateMe({
        firstName: values.firstName,
        lastName: values.lastName,
        phone: toE164(values.phone, values.phoneCountry),
        // The API can't clear the city: an empty field leaves it as is.
        ...(values.city && { city: values.city }),
      });
      await updateUser(updated);
      reset(toFormValues(updated));
      setSaved(true);
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  });

  return (
    <FormBody>
      {saved && !formState.isDirty && <FormBanner>Vos informations ont été mises à jour.</FormBanner>}
      {serverError && <FormBanner tone="error">{serverError}</FormBanner>}

      <FormRow>
        <FormTextField control={control} name="firstName" label="Prénom" autoComplete="given-name" />
        <FormTextField control={control} name="lastName" label="Nom" autoComplete="family-name" />
      </FormRow>

      <TextField
        label="E-mail"
        icon={Mail}
        value={user.email ?? ''}
        editable={false}
        hint="Votre e-mail sert d'identifiant : il ne peut pas être modifié."
      />

      <FormPhoneField
        control={control}
        name="phone"
        countryName="phoneCountry"
        label="Numéro de portable"
        hint="Utilisé pour vos rappels la veille de chaque rendez-vous."
      />

      <FormTextField
        control={control}
        name="city"
        label="Ville"
        icon={MapPin}
        placeholder="Ex. Paris"
        autoComplete="postal-address-locality"
        textContentType="addressCity"
        hint="Affichée dans « Autour de vous » sur l'accueil."
      />

      <Button
        title="Enregistrer les modifications"
        disabled={!formState.isDirty}
        loading={formState.isSubmitting}
        onPress={() => onSubmit()}
      />
    </FormBody>
  );
}
