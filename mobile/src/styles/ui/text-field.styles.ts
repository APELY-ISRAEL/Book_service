import { StyleSheet } from 'react-native';

import { AppColors } from '@/constants/colors';
import { Radius, Sizes } from '@/constants/layout';
import { TextVariants } from '@/constants/typography';

export const textFieldStyles = StyleSheet.create({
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
