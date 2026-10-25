import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { AppColors } from '@/constants/colors';
import type { AppNotification } from '@/types/notification';

import { NotificationItem } from './notification-item';

interface NotificationListProps {
  notifications: AppNotification[];
  onPressItem: (notification: AppNotification) => void;
}

export function NotificationList({ notifications, onPressItem }: NotificationListProps) {
  return (
    <Card style={styles.card}>
      {notifications.map((notification, index) => (
        <Fragment key={notification.id}>
          {index > 0 && <View style={styles.divider} />}
          <NotificationItem notification={notification} onPress={() => onPressItem(notification)} />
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
