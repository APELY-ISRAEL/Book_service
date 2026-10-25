import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppColors } from '@/constants/colors';

import { AppText } from './app-text';
import { Button } from './button';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon: Icon, title, message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <View style={styles.icon}>
        <Icon size={28} color={AppColors.primary} />
      </View>
      <AppText variant="title" style={styles.center}>
        {title}
      </AppText>
      <AppText color="textMuted" style={styles.center}>
        {message}
      </AppText>
      {actionLabel && onAction && (
        <Button title={actionLabel} size="medium" onPress={onAction} style={styles.action} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 40,
  },
  icon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    backgroundColor: AppColors.surfaceSelected,
  },
  center: {
    textAlign: 'center',
  },
  action: {
    marginTop: 12,
  },
});
