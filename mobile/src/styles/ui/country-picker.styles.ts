import { StyleSheet } from 'react-native';

import { AppColors } from '@/constants/colors';
import { Radius, Sizes } from '@/constants/layout';

export const countryPickerStyles = StyleSheet.create({
  trigger: {
    width: 92,
    height: Sizes.input,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: AppColors.borderInput,
    backgroundColor: AppColors.surface,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: AppColors.backdrop,
  },
  sheet: {
    maxHeight: '70%',
    paddingTop: 20,
    paddingHorizontal: Sizes.screenPadding,
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
    backgroundColor: AppColors.surface,
  },
  title: {
    marginBottom: 8,
  },
  option: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: AppColors.divider,
  },
  optionPressed: {
    backgroundColor: AppColors.background,
  },
});
