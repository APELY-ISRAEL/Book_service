import { StyleSheet } from 'react-native';

import { Sizes } from '@/constants/layout';

export const otpStyles = StyleSheet.create({
  recipient: {
    minHeight: Sizes.touch,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: -12,
    marginBottom: 22,
  },
  recipientText: {
    flexShrink: 1,
  },
  resend: {
    marginTop: 24,
    gap: 8,
  },
  notice: {
    marginTop: 20,
  },
});
