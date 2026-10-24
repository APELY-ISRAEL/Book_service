import type { LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { AppColors, type AppColor } from '@/constants/colors';
import { Sizes } from '@/constants/layout';
import { buttonStyles as styles } from '@/styles/ui/button.styles';

import { AppText } from './app-text';

type ButtonVariant = 'primary' | 'outline' | 'ghost';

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
  outline: 'primary',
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
