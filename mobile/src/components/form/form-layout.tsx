import { Children, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { InfoBanner, type InfoBannerProps } from '@/components/ui/info-banner';

/** Building blocks shared by the auth form screens (login, signup, OTP, recovery). */

export function FormBody({ children }: { children: ReactNode }) {
  return <View style={styles.body}>{children}</View>;
}

/** Fields side by side, sharing the width equally. */
export function FormRow({ children }: { children: ReactNode }) {
  return (
    <View style={styles.row}>
      {Children.map(children, (child) => (
        <View style={styles.cell}>{child}</View>
      ))}
    </View>
  );
}

/** Pinned to the bottom of the screen (see `Screen`). */
export function FormFooter({ children }: { children: ReactNode }) {
  return <View style={styles.footer}>{children}</View>;
}

export function FormBanner({ style, ...props }: InfoBannerProps) {
  return <InfoBanner {...props} style={[styles.banner, style]} />;
}

const styles = StyleSheet.create({
  body: {
    gap: 14,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  cell: {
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
