import { StyleSheet } from 'react-native';

import { Sizes } from '@/constants/layout';

export const loginStyles = StyleSheet.create({
  options: {
    minHeight: Sizes.touch,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  remember: {
    flexShrink: 1,
  },
  submit: {
    marginTop: 8,
  },
});
