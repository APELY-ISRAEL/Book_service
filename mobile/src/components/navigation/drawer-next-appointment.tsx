import { CalendarClock } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';
import type { Appointment } from '@/types/booking';
import { formatLongDate, formatTime } from '@/utils/format';

interface DrawerNextAppointmentProps {
  appointment: Appointment;
  onPress: () => void;
}

export function DrawerNextAppointment({ appointment: { booking, offer }, onPress }: DrawerNextAppointmentProps) {
  const start = new Date(booking.startAt);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <CalendarClock size={22} color={AppColors.accent} />
      <View style={styles.flex}>
        <AppText variant="caption" color="accent">
          PROCHAIN RENDEZ-VOUS
        </AppText>
        <AppText variant="label" color="textOnPrimary" numberOfLines={1}>
          {offer.service.name}
        </AppText>
        <AppText variant="small" color="textOnPrimary" numberOfLines={1}>
          {formatLongDate(start)} à {formatTime(start)}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: Radius.lg,
    backgroundColor: AppColors.primaryDark,
  },
  pressed: {
    opacity: 0.85,
  },
  flex: {
    flex: 1,
    gap: 2,
  },
});
