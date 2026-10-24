import { Check } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { FieldMessage } from '@/components/ui/field-message';
import { AppColors } from '@/constants/colors';
import { Sizes } from '@/constants/layout';

interface FormCheckboxProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  /** Plain text, or an <AppText> tree for inline links. */
  label: ReactNode;
}

export function FormCheckbox<T extends FieldValues>({ control, name, label }: FormCheckboxProps<T>) {
  const { field, fieldState } = useController({ control, name });
  const checked = !!field.value;
  const error = fieldState.error?.message;

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        onPress={() => field.onChange(!checked)}
        style={styles.row}>
        <View style={[styles.box, checked && styles.boxChecked, !!error && styles.boxInvalid]}>
          {checked && <Check size={14} strokeWidth={3} color={AppColors.textOnPrimary} />}
        </View>
        {typeof label === 'string' ? (
          <AppText variant="small" style={styles.label}>
            {label}
          </AppText>
        ) : (
          <View style={styles.label}>{label}</View>
        )}
      </Pressable>
      <FieldMessage error={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    minHeight: Sizes.touch,
    paddingVertical: 4,
  },
  box: {
    width: 22,
    height: 22,
    marginTop: 1,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: AppColors.borderInput,
    backgroundColor: AppColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxChecked: {
    borderColor: AppColors.primary,
    backgroundColor: AppColors.primary,
  },
  boxInvalid: {
    borderColor: AppColors.error,
  },
  label: {
    flex: 1,
  },
});
