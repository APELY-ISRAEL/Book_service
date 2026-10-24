import { StyleSheet } from 'react-native';

import { AppColors } from '@/constants/colors';
import { Radius, Sizes } from '@/constants/layout';

export const buttonStyles = StyleSheet.create({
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
  outline: {
    backgroundColor: AppColors.surface,
    borderWidth: 1.5,
    borderColor: AppColors.primary,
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
