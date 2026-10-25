import { BellRing, Hourglass, Mail, MessageSquareText, type LucideIcon } from 'lucide-react-native';
import { Fragment } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';
import type { NotificationChannel, NotificationPreference } from '@/types/notification';

const ICONS: Record<NotificationChannel, LucideIcon> = {
  push: BellRing,
  sms: MessageSquareText,
  email: Mail,
  waitlist: Hourglass,
};

interface NotificationPreferencesProps {
  preferences: NotificationPreference[];
  onToggle: (channel: NotificationChannel, enabled: boolean) => void;
}

export function NotificationPreferences({ preferences, onToggle }: NotificationPreferencesProps) {
  return (
    <Card style={styles.card}>
      {preferences.map(({ channel, title, description, enabled }, index) => {
        const Icon = ICONS[channel];
        return (
          <Fragment key={channel}>
            {index > 0 && <View style={styles.divider} />}
            <View style={styles.row}>
              <View style={styles.icon}>
                <Icon size={20} color={AppColors.primary} />
              </View>
              <View style={styles.text}>
                <AppText variant="label">{title}</AppText>
                <AppText variant="small" color="textMuted">
                  {description}
                </AppText>
              </View>
              <Switch
                accessibilityLabel={title}
                value={enabled}
                onValueChange={(value) => onToggle(channel, value)}
                trackColor={{ false: AppColors.border, true: AppColors.primary }}
                thumbColor={AppColors.surface}
              />
            </View>
          </Fragment>
        );
      })}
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.surfaceSelected,
  },
  text: {
    flex: 1,
  },
});
