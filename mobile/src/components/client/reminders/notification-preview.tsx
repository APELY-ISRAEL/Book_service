import { CalendarSync, CircleCheck, Smartphone } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { BrandMark } from '@/components/ui/brand-mark';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tag } from '@/components/ui/tag';
import { APP_NAME } from '@/constants/app';
import { AppColors } from '@/constants/colors';
import type { AppNotification } from '@/types/notification';
import { formatRelative } from '@/utils/format';

interface NotificationPreviewProps {
  notification: AppNotification;
  confirmed: boolean;
  /** Only an accepted booking can be confirmed. */
  canConfirm?: boolean;
  confirming?: boolean;
  onConfirm: () => void;
  onReschedule: () => void;
}

/** What the reminder looks like on the phone, with its quick actions. */
export function NotificationPreview({
  notification,
  confirmed,
  canConfirm = true,
  confirming = false,
  onConfirm,
  onReschedule,
}: NotificationPreviewProps) {
  return (
    <View style={styles.container}>
      <View style={styles.label}>
        <Smartphone size={16} color={AppColors.textMuted} />
        <AppText variant="small" color="textMuted" style={styles.flex}>
          Dernier rappel reçu
        </AppText>
      </View>

      <Card>
        <View style={styles.app}>
          <BrandMark />
          <AppText variant="label" style={styles.flex}>
            {APP_NAME}
          </AppText>
          <AppText variant="caption" color="textMuted">
            {formatRelative(new Date(notification.createdAt))}
          </AppText>
        </View>

        <AppText variant="title">🔔 {notification.title}</AppText>
        <AppText color="textMuted">{notification.message}</AppText>

        {confirmed ? (
          <Tag icon={CircleCheck} tone="primary" label="Présence confirmée" />
        ) : (
          <>
            {canConfirm && (
              <Button
                size="medium"
                title="Confirmer ma présence"
                iconLeft={CircleCheck}
                loading={confirming}
                onPress={onConfirm}
              />
            )}
            <Button
              variant="soft"
              size="medium"
              title="Repousser / Annuler"
              iconLeft={CalendarSync}
              onPress={onReschedule}
            />
          </>
        )}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  label: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  flex: {
    flex: 1,
  },
  app: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});
