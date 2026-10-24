import { Text, type TextProps } from 'react-native';

import { AppColors, type AppColor } from '@/constants/colors';
import type { TextVariant } from '@/constants/typography';

import { StyleSheet } from 'react-native';

import { TextVariants } from '@/constants/typography';

const appTextStyles = StyleSheet.create(TextVariants);

export type AppTextProps = TextProps & {
  variant?: TextVariant;
  color?: AppColor;
};

/** The only Text used by screens: brand font + color tokens. */
export function AppText({ variant = 'body', color = 'text', style, ...rest }: AppTextProps) {
  return <Text style={[appTextStyles[variant], { color: AppColors[color] }, style]} {...rest} />;
}
