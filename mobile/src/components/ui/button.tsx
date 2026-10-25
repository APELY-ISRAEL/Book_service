import type { LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { AppColors, type AppColor } from '@/constants/colors';
import { Radius, Sizes } from '@/constants/layout';

import { AppText } from './app-text';

type ButtonVariant = 'primary' | 'soft' | 'outline' | 'danger' | 'ghost';

export type ButtonProps = Omit<PressableProps, 'style' | 'children'> & {
  title: string;
  variant?: ButtonVariant;
  size?: 'large' | 'medium';
  loading?: boolean;
  iconLeft?: LucideIcon;
  iconRight?: LucideIcon;
  style?: StyleProp<ViewStyle>;
};

const TEXT_COLOR: Record<ButtonVariant, AppColor> = {
  primary: 'textOnPrimary',
  soft: 'primary',
  outline: 'primary',
  danger: 'error',
  ghost: 'primary',
};

export function Button({
  title,
  variant = 'primary',
  size = 'large',
  loading = false,
  disabled,
  iconLeft: IconLeft,
  iconRight: IconRight,
  style,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const textColor: AppColor = isDisabled && variant !== 'ghost' ? 'placeholder' : TEXT_COLOR[variant];
  const iconColor = AppColors[textColor];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        variant !== 'ghost' && styles[size],
        styles[variant],
        isDisabled && variant !== 'ghost' && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}
      {...rest}>
      {loading ? (
        <ActivityIndicator color={iconColor} />
      ) : (
        <>
          {IconLeft && <IconLeft size={Sizes.icon} color={iconColor} />}
          <AppText variant="button" color={textColor}>
            {title}
          </AppText>
          {IconRight && <IconRight size={Sizes.icon} color={iconColor} />}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 20,
  },
  large: {
    height: Sizes.button,
    borderRadius: Radius.xxl,
  },
  medium: {
    height: Sizes.input,
    borderRadius: Radius.md,
  },
  primary: {
    backgroundColor: AppColors.primary,
  },
  soft: {
    backgroundColor: AppColors.surfaceSelected,
  },
  outline: {
    backgroundColor: AppColors.surface,
    borderWidth: 1.5,
    borderColor: AppColors.primary,
  },
  danger: {
    backgroundColor: AppColors.surface,
    borderWidth: 1.5,
    borderColor: AppColors.error,
  },
  ghost: {
    backgroundColor: 'transparent',
    minHeight: Sizes.touch,
  },
  disabled: {
    backgroundColor: AppColors.surfaceDisabled,
    borderColor: AppColors.surfaceDisabled,
  },
  pressed: {
    opacity: 0.85,
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
});
