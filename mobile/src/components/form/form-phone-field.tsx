import { useMemo, useState } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import PhoneInput, { getCountryByCca2 } from 'rn-international-phone-number';

import { AppText } from '@/components/ui/app-text';
import { FieldMessage } from '@/components/ui/field-message';
import { AppColors } from '@/constants/colors';
import { Radius, Sizes } from '@/constants/layout';
import { TextVariants } from '@/constants/typography';

interface FormPhoneFieldProps<T extends FieldValues> {
  control: Control<T>;
  /** Field holding the national number, as formatted by the input. */
  name: FieldPath<T>;
  /** Field holding the country ISO code (`FR`). */
  countryName: FieldPath<T>;
  label?: string;
  hint?: string;
}

export function FormPhoneField<T extends FieldValues>({ control, name, countryName, label, hint }: FormPhoneFieldProps<T>) {
  const [focused, setFocused] = useState(false);
  const {
    field: { ref, value, onChange, onBlur },
    fieldState,
  } = useController({ control, name });
  const {
    field: { value: cca2, onChange: onCountryChange },
  } = useController({ control, name: countryName });
  const error = fieldState.error?.message;
  const country = useMemo(() => getCountryByCca2(cca2) ?? null, [cca2]);

  return (
    <View style={styles.container}>
      {label && <AppText variant="label">{label}</AppText>}
      <PhoneInput
        ref={ref}
        language="fra"
        placeholderType="number"
        value={value ?? ''}
        onChangePhoneNumber={onChange}
        country={country}
        onChangeCountry={(c) => onCountryChange(c.cca2)}
        modalSearchInputPlaceholder="Rechercher un pays"
        modalNotFoundCountryMessage="Aucun pays trouvé"
        modalSearchInputSelectionColor={AppColors.primary}
        modalSearchInputFocusedBorderColor={AppColors.borderFocus}
        phoneInputPlaceholderTextColor={AppColors.placeholder}
        phoneInputSelectionColor={AppColors.primary}
        phoneInputStyles={{
          container: [styles.field, focused && styles.focused, !!error && styles.invalid],
          flagContainer: styles.flagContainer,
          caret: styles.caret,
          divider: styles.divider,
          callingCode: styles.callingCode,
          input: styles.input,
        }}
        autoComplete="tel"
        textContentType="telephoneNumber"
        accessibilityLabelPhoneInput={label}
        accessibilityLabelCountriesButton="Choisir le pays"
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          onBlur();
        }}
      />
      <FieldMessage error={error} hint={hint} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  field: {
    height: Sizes.input,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: AppColors.borderInput,
    backgroundColor: AppColors.surface,
    overflow: 'hidden',
  },
  focused: {
    borderColor: AppColors.borderFocus,
    boxShadow: `0 0 0 3px ${AppColors.focusRing}`,
  },
  invalid: {
    borderColor: AppColors.error,
  },
  flagContainer: {
    backgroundColor: AppColors.surfaceSelected,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
  },
  caret: {
    color: AppColors.textMuted,
  },
  divider: {
    backgroundColor: AppColors.divider,
  },
  callingCode: {
    ...TextVariants.input,
    color: AppColors.text,
  },
  input: {
    ...TextVariants.input,
    color: AppColors.text,
  },
});
