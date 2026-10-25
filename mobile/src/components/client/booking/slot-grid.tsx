import { Sun, Sunset, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';
import type { TimeSlot } from '@/types/booking';
import { formatTime } from '@/utils/format';

interface SlotGridProps {
  slots: TimeSlot[];
  value: string | null;
  onChange: (startAt: string) => void;
}

const PERIODS: { title: string; icon: LucideIcon; matches: (hour: number) => boolean }[] = [
  { title: 'Matinée', icon: Sun, matches: (hour) => hour < 12 },
  { title: 'Après-midi', icon: Sunset, matches: (hour) => hour >= 12 },
];

export function SlotGrid({ slots, value, onChange }: SlotGridProps) {
  return (
    <View style={styles.container}>
      {PERIODS.map(({ title, icon: Icon, matches }) => {
        const periodSlots = slots.filter((slot) => matches(new Date(slot.startAt).getHours()));
        if (periodSlots.length === 0) return null;

        return (
          <View key={title} style={styles.period}>
            <View style={styles.periodHeader}>
              <Icon size={18} color={AppColors.warning} />
              <AppText variant="bodyStrong" style={styles.periodTitle}>
                {title}
              </AppText>
              <AppText variant="small" color="textMuted">
                {periodSlots.length} créneau{periodSlots.length > 1 ? 'x' : ''}
              </AppText>
            </View>

            <View style={styles.grid}>
              {periodSlots.map((slot) => {
                const selected = slot.startAt === value;
                const full = !!slot.isFull;
                return (
                  <Pressable
                    key={slot.startAt}
                    accessibilityRole="button"
                    accessibilityState={{ selected, disabled: full }}
                    disabled={full}
                    onPress={() => onChange(slot.startAt)}
                    style={[styles.slot, selected && styles.selected, full && styles.full]}>
                    <AppText
                      variant="bodyStrong"
                      color={selected ? 'textOnPrimary' : full ? 'placeholder' : 'text'}
                      style={full && styles.struck}>
                      {formatTime(new Date(slot.startAt))}
                    </AppText>
                    <AppText variant="caption" color={selected ? 'accent' : full ? 'placeholder' : 'textMuted'}>
                      {full ? 'Complet' : selected ? 'Sélection' : 'Dispo'}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 18,
  },
  period: {
    gap: 10,
  },
  periodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  periodTitle: {
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  slot: {
    width: '23%',
    flexGrow: 1,
    maxWidth: '24%',
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: AppColors.divider,
    backgroundColor: AppColors.surface,
  },
  selected: {
    backgroundColor: AppColors.primary,
    borderColor: AppColors.primary,
  },
  full: {
    borderStyle: 'dashed',
    backgroundColor: AppColors.background,
  },
  struck: {
    textDecorationLine: 'line-through',
  },
});
