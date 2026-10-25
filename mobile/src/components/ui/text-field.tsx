import type { LucideIcon } from 'lucide-react-native';
import { useState, type ReactNode, type Ref } from 'react';
import { StyleSheet, TextInput, View, type StyleProp, type TextInputInstance, type TextInputProps, type ViewStyle } from 'react-native';

import { AppColors } from '@/constants/colors';
import { Radius, Sizes } from '@/constants/layout';
import { TextVariants } from '@/constants/typography';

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

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: Sizes.input,
    paddingLeft: 14,
    paddingRight: 14,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: AppColors.borderInput,
    backgroundColor: AppColors.surface,
  },
  withAccessory: {
    paddingRight: 4,
  },
  focused: {
    borderColor: AppColors.borderFocus,
    boxShadow: `0 0 0 3px ${AppColors.focusRing}`,
  },
  invalid: {
    borderColor: AppColors.error,
  },
  input: {
    ...TextVariants.input,
    flex: 1,
    minWidth: 0,
    height: '100%',
    padding: 0,
    color: AppColors.text,
  },
});
