import { Children, Fragment, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { AppColors } from '@/constants/colors';

interface SettingsSectionProps {
  title: string;
  children: ReactNode;
}

/** Titled group of `SettingsRow`, separated by thin lines. */
export function SettingsSection({ title, children }: SettingsSectionProps) {
  return (
    <View style={styles.section}>
      <AppText variant="caption" color="textMuted" style={styles.title}>
        {title.toUpperCase()}
      </AppText>
      <Card style={styles.card}>
        {Children.toArray(children).map((child, index) => (
          <Fragment key={index}>
            {index > 0 && <View style={styles.divider} />}
            {child}
          </Fragment>
        ))}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 8,
  },
  title: {
    marginLeft: 4,
    letterSpacing: 0.6,
  },
  card: {
    gap: 0,
    paddingVertical: 4,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 52,
    backgroundColor: AppColors.divider,
  },
});
