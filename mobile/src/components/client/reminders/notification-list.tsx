import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { AppColors } from '@/constants/colors';
import type { AppNotification } from '@/types/notification';

import { NotificationItem } from './notification-item';

interface NotificationListProps {
  notifications: AppNotification[];
  onPressItem: (notification: AppNotification) => void;
  onLongPressItem?: (notification: AppNotification) => void;
  /** Shows each message in full. */
  expanded?: boolean;
}

export function NotificationList({ notifications, onPressItem, onLongPressItem, expanded }: NotificationListProps) {
  return (
    <Card style={styles.card}>
      {notifications.map((notification, index) => (
        <Fragment key={notification.id}>
          {index > 0 && <View style={styles.divider} />}
          <NotificationItem
            notification={notification}
            expanded={expanded}
            onPress={() => onPressItem(notification)}
            onLongPress={onLongPressItem && (() => onLongPressItem(notification))}
          />
        </Fragment>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 0,
    paddingVertical: 4,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: AppColors.divider,
  },
});
