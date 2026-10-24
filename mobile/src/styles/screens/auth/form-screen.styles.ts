import { StyleSheet } from 'react-native';

/** Layout shared by the auth form screens (login, signup, OTP, recovery). */
export const formScreenStyles = StyleSheet.create({
  form: {
    gap: 14,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  half: {
    flex: 1,
  },
  banner: {
    marginBottom: 16,
  },
  footer: {
    marginTop: 'auto',
    paddingTop: 24,
    gap: 8,
  },
});
