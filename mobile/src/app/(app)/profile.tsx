import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react-native';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Alert } from 'react-native';

import { ProfileAvatar } from '@/components/account/profile-avatar';
import { FormBanner, FormBody, FormRow } from '@/components/form/form-layout';
import { FormPhoneField } from '@/components/form/form-phone-field';
import { FormTextField } from '@/components/form/form-text-field';
import { AppScreen } from '@/components/navigation/app-screen';
import { Button } from '@/components/ui/button';
// API — PATCH /me, then PUT /me/avatar for the photo.
import { CURRENT_USER, updateCurrentUser } from '@/mocks/user';
import { profileSchema, type ProfileForm } from '@/validation/account.schemas';

export default function ProfileScreen() {
  const [saved, setSaved] = useState(false);

  const { control, handleSubmit, formState, reset } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: CURRENT_USER.firstName,
      lastName: CURRENT_USER.lastName,
      email: CURRENT_USER.email,
      phoneCountry: CURRENT_USER.phoneCountry,
      phone: CURRENT_USER.phone,
    },
  });
  const [firstName, lastName, email] = useWatch({ control, name: ['firstName', 'lastName', 'email'] });

  const onSubmit = handleSubmit(async (values) => {
    // API — await userService.updateMe({ ...values, phone: toE164(values.phone, values.phoneCountry) });
    updateCurrentUser(values);
    reset(values);
    setSaved(true);
  });

  return (
    <AppScreen title="Mon profil" hasTabBar={false}>
      <ProfileAvatar
        firstName={firstName}
        lastName={lastName}
        email={email}
        onChangePhoto={() => Alert.alert('Photo de profil', 'Le choix de la photo arrive dans une prochaine version.')}
      />

      {saved && !formState.isDirty && <FormBanner>Vos informations ont été mises à jour.</FormBanner>}

      <FormBody>
        <FormRow>
          <FormTextField control={control} name="firstName" label="Prénom" autoComplete="given-name" />
          <FormTextField control={control} name="lastName" label="Nom" autoComplete="family-name" />
        </FormRow>
        <FormTextField
          control={control}
          name="email"
          label="E-mail"
          icon={Mail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <FormPhoneField
          control={control}
          name="phone"
          countryName="phoneCountry"
          label="Numéro de portable"
          hint="Utilisé pour vos rappels la veille de chaque rendez-vous."
        />
        <Button
          title="Enregistrer"
          disabled={!formState.isDirty}
          loading={formState.isSubmitting}
          onPress={() => onSubmit()}
        />
      </FormBody>
    </AppScreen>
  );
}
