import type { LucideIcon } from 'lucide-react-native';
import { useState, type ReactNode, type Ref } from 'react';
import { TextInput, View, type StyleProp, type TextInputInstance, type TextInputProps, type ViewStyle } from 'react-native';

import { AppColors } from '@/constants/colors';
import { Sizes } from '@/constants/layout';
import { textFieldStyles as styles } from '@/styles/ui/text-field.styles';

import { AppText } from './app-text';
import { FieldMessage } from './field-message';

export type TextFieldProps = TextInputProps & {
  label?: string;
  icon?: LucideIcon;
  error?: string;
  hint?: string;
  /** Red border without a message (the message is rendered by a parent). */
  invalid?: boolean;
  /** Element rendered inside the field, on the right (e.g. the password eye). */
  accessory?: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  ref?: Ref<TextInputInstance>;
};

export function TextField({
  label,
  icon: Icon,
  error,
  hint,
  invalid,
  accessory,
  containerStyle,
  onFocus,
  onBlur,
  ref,
  ...inputProps
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <AppText variant="label">{label}</AppText>}
      <View style={[styles.field, !!accessory && styles.withAccessory, focused && styles.focused, (invalid || !!error) && styles.invalid]}>
        {Icon && <Icon size={Sizes.icon} color={AppColors.textMuted} />}
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          placeholderTextColor={AppColors.placeholder}
          selectionColor={AppColors.primary}
          style={styles.input}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...inputProps}
        />
        {accessory}
      </View>
      <FieldMessage error={error} hint={hint} />
    </View>
  );
}
