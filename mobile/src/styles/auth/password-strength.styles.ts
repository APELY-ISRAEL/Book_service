import { StyleSheet } from 'react-native';

import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';

export const passwordStrengthStyles = StyleSheet.create({
  container: {
    gap: 8,
  },
  segments: {
    flexDirection: 'row',
    gap: 6,
  },
  segment: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: AppColors.divider,
  },
  segmentOn: {
    backgroundColor: AppColors.primary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  criteria: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 28,
    paddingHorizontal: 10,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: AppColors.border,
    backgroundColor: AppColors.surface,
  },
  chipOk: {
    borderColor: AppColors.surfaceSelected,
    backgroundColor: AppColors.surfaceSelected,
  },
});
