import { CalendarCheck, CircleCheck, ShieldCheck } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { AppColors } from '@/constants/colors';
import { formatLongDate, formatPrice, formatTime } from '@/utils/format';

interface BookingConfirmBarProps {
  /** Start of the chosen slot, `null` while none is picked. */
  startAt: string | null;
  /** `null` = no preference. */
  staffName: string | null;
  price: number;
  loading: boolean;
  onConfirm: () => void;
  /** Moving an existing booking instead of creating one. */
  isReschedule?: boolean;
}

export function BookingConfirmBar({ startAt, staffName, price, loading, onConfirm, isReschedule = false }: BookingConfirmBarProps) {
  const date = startAt ? new Date(startAt) : null;

  return (
    <View style={styles.container}>
      <View style={styles.summary}>
        <CalendarCheck size={22} color={AppColors.primary} />
        <View style={styles.when}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {date ? `${formatLongDate(date)} à ${formatTime(date)}` : 'Choisissez un créneau'}
          </AppText>
          <AppText variant="caption" color="textMuted" numberOfLines={1}>
            {staffName ? `Avec ${staffName}` : 'Avec le 1er professionnel disponible'}
          </AppText>
        </View>
        <View style={styles.price}>
          <AppText variant="title" color="primary">
            {formatPrice(price)}
          </AppText>
          {price > 0 && (
            <AppText variant="caption" color="warning">
              TTC
            </AppText>
          )}
        </View>
      </View>

      <Button
        title={isReschedule ? 'Déplacer le rendez-vous' : `Confirmer la réservation (${formatPrice(price)})`}
        iconLeft={CircleCheck}
        disabled={!date}
        loading={loading}
        onPress={onConfirm}
      />

      <View style={styles.policy}>
        <ShieldCheck size={14} color={AppColors.textMuted} />
        <AppText variant="caption" color="textMuted">
          Annulation gratuite jusqu&apos;à 24 h avant le rendez-vous
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  when: {
    flex: 1,
  },
  price: {
    alignItems: 'flex-end',
  },
  policy: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
});
