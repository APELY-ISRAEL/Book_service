import { StyleSheet } from 'react-native';

import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';
import { FontFamily } from '@/constants/typography';

export const otpInputStyles = StyleSheet.create({
  container: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  cell: {
    flex: 1,
    maxWidth: 52,
    height: 60,
    padding: 0,
    borderRadius: Radius.md,
    borderWidth: 2,
    borderColor: AppColors.borderInput,
    backgroundColor: AppColors.surface,
    textAlign: 'center',
    fontFamily: FontFamily.extraBold,
    fontSize: 24,
    color: AppColors.text,
  },
  filled: {
    borderColor: AppColors.primary,
    backgroundColor: AppColors.surfaceSelected,
  },
  focused: {
    borderColor: AppColors.primary,
    boxShadow: `0 0 0 3px ${AppColors.focusRing}`,
  },
  invalid: {
    borderColor: AppColors.error,
  },
});
