import { StyleSheet } from 'react-native';

import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';

export const infoBannerStyles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: Radius.lg,
  },
  soft: {
    backgroundColor: AppColors.surfaceSelected,
  },
  outline: {
    backgroundColor: AppColors.surface,
    borderWidth: 1,
    borderColor: AppColors.divider,
  },
  error: {
    backgroundColor: AppColors.errorSoft,
  },
  text: {
    flex: 1,
  },
});
