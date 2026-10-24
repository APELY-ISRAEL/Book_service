import { Eye, EyeOff, Lock } from 'lucide-react-native';
import { useState } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { Pressable, StyleSheet } from 'react-native';

import { TextField, type TextFieldProps } from '@/components/ui/text-field';
import { AppColors } from '@/constants/colors';
import { Radius, Sizes } from '@/constants/layout';

type FormPasswordFieldProps<T extends FieldValues> = Omit<
  TextFieldProps,
  'value' | 'onChangeText' | 'error' | 'secureTextEntry' | 'accessory' | 'icon'
> & {
  control: Control<T>;
  name: FieldPath<T>;
};

export function FormPasswordField<T extends FieldValues>({ control, name, ...props }: FormPasswordFieldProps<T>) {
  const {
    field: { ref, value, onChange, onBlur },
    fieldState,
  } = useController({ control, name });
  const [visible, setVisible] = useState(false);
  const ToggleIcon = visible ? EyeOff : Eye;

  return (
    <TextField
      ref={ref}
      icon={Lock}
      secureTextEntry={!visible}
      autoCapitalize="none"
      autoCorrect={false}
      accessory={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          onPress={() => setVisible((v) => !v)}
          style={styles.toggle}>
          <ToggleIcon size={Sizes.icon} color={visible ? AppColors.primary : AppColors.textMuted} />
        </Pressable>
      }
      value={value ?? ''}
      onChangeText={onChange}
      onBlur={onBlur}
      error={fieldState.error?.message}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  toggle: {
    width: Sizes.touch,
    height: Sizes.touch,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
