import { Bell, CalendarCheck } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { AppColors } from '@/constants/colors';
import type { AppNotification } from '@/types/notification';
import { formatRelative } from '@/utils/format';

interface NotificationItemProps {
  notification: AppNotification;
  onPress: () => void;
}

export function NotificationItem({ notification, onPress }: NotificationItemProps) {
  const { title, message, isRead, bookingId, createdAt } = notification;
  const Icon = bookingId ? CalendarCheck : Bell;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${isRead ? '' : 'Non lue. '}${title}. ${message}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={[styles.icon, !isRead && styles.iconUnread]}>
        <Icon size={20} color={isRead ? AppColors.textMuted : AppColors.primary} />
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <AppText variant={isRead ? 'small' : 'label'} numberOfLines={1} style={styles.title}>
            {title}
          </AppText>
          <AppText variant="caption" color="textMuted">
            {formatRelative(new Date(createdAt))}
          </AppText>
        </View>
        <AppText variant="small" color="textMuted" numberOfLines={2}>
          {message}
        </AppText>
      </View>

      {!isRead && <View style={styles.dot} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 12,
  },
  pressed: {
    opacity: 0.7,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.background,
  },
  iconUnread: {
    backgroundColor: AppColors.surfaceSelected,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    flex: 1,
  },
  dot: {
    width: 8,
    height: 8,
    marginTop: 8,
    borderRadius: 4,
    backgroundColor: AppColors.warning,
  },
});
