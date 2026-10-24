import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import { TextField, type TextFieldProps } from '@/components/ui/text-field';

export type FormTextFieldProps<T extends FieldValues> = Omit<TextFieldProps, 'value' | 'onChangeText' | 'error'> & {
  control: Control<T>;
  name: FieldPath<T>;
};

export function FormTextField<T extends FieldValues>({ control, name, onBlur, ...props }: FormTextFieldProps<T>) {
  const {
    field: { ref, value, onChange, onBlur: markTouched },
    fieldState,
  } = useController({ control, name });

  return (
    <TextField
      ref={ref}
      value={value ?? ''}
      onChangeText={onChange}
      onBlur={(e) => {
        markTouched();
        onBlur?.(e);
      }}
      error={fieldState.error?.message}
      {...props}
    />
  );
}
