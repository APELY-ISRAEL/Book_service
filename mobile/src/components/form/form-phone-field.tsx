import { Phone } from 'lucide-react-native';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { CountryPicker } from '@/components/ui/country-picker';
import { FieldMessage } from '@/components/ui/field-message';
import { TextField } from '@/components/ui/text-field';
import { DEFAULT_COUNTRY, DIAL_COUNTRIES } from '@/constants/countries';

interface FormPhoneFieldProps<T extends FieldValues> {
  control: Control<T>;
  /** Field holding the national number. */
  name: FieldPath<T>;
  /** Field holding the dial code (`+33`). */
  dialCodeName: FieldPath<T>;
  label?: string;
  hint?: string;
}

export function FormPhoneField<T extends FieldValues>({ control, name, dialCodeName, label, hint }: FormPhoneFieldProps<T>) {
  const {
    field: { ref, value, onChange, onBlur },
    fieldState,
  } = useController({ control, name });
  const {
    field: { value: dialCode, onChange: onDialCodeChange },
  } = useController({ control, name: dialCodeName });
  const error = fieldState.error?.message;
  const country = DIAL_COUNTRIES.find((c) => c.dial === dialCode) ?? DEFAULT_COUNTRY;

  return (
    <View style={styles.container}>
      {label && <AppText variant="label">{label}</AppText>}
      <View style={styles.row}>
        <CountryPicker value={country} onChange={(c) => onDialCodeChange(c.dial)} />
        <TextField
          ref={ref}
          icon={Phone}
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
          placeholder={country.example}
          containerStyle={styles.number}
          accessibilityLabel={label}
          value={value ?? ''}
          onChangeText={onChange}
          onBlur={onBlur}
          // The message goes under the whole row, not under the number only.
          invalid={!!error}
        />
      </View>
      <FieldMessage error={error} hint={hint} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  number: {
    flex: 1,
  },
});
