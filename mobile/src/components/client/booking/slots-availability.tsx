import { Clock } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';

export function SlotsAvailability({ freeCount }: { freeCount: number }) {
  return (
    <View style={styles.row}>
      <View style={styles.pill}>
        <View style={[styles.dot, freeCount === 0 && styles.dotNone]} />
        <AppText variant="caption" color="primary">
          {freeCount === 0
            ? 'Complet ce jour'
            : `${freeCount} créneau${freeCount > 1 ? 'x' : ''} disponible${freeCount > 1 ? 's' : ''} ce jour`}
        </AppText>
      </View>
      <View style={styles.timezone}>
        <Clock size={14} color={AppColors.warning} />
        <AppText variant="caption" color="textMuted">
          Heure de Paris
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    backgroundColor: AppColors.surfaceSelected,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: AppColors.primary,
  },
  dotNone: {
    backgroundColor: AppColors.error,
  },
  timezone: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
});
