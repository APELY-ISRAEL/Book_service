import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { AppColors } from '@/constants/colors';
import { Radius, Sizes } from '@/constants/layout';
import { formatDayShort, formatLongDate, isSameDay } from '@/utils/format';

interface DayPickerProps {
  days: Date[];
  value: Date;
  onChange: (day: Date) => void;
  /** Dot under the days that still have free slots. */
  hasSlots: (day: Date) => boolean;
}

export function DayPicker({ days, value, onChange, hasSlots }: DayPickerProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll} contentContainerStyle={styles.row}>
      {days.map((day) => {
        const selected = isSameDay(day, value);
        const available = hasSlots(day);
        return (
          <Pressable
            key={day.toISOString()}
            accessibilityRole="button"
            accessibilityLabel={`${formatLongDate(day)}${available ? '' : ', complet'}`}
            accessibilityState={{ selected }}
            onPress={() => onChange(day)}
            style={[styles.day, selected && styles.selected]}>
            <AppText variant="caption" color={selected ? 'textOnPrimary' : 'textMuted'}>
              {formatDayShort(day)}
            </AppText>
            <AppText variant="title" color={selected ? 'textOnPrimary' : 'text'}>
              {day.getDate()}
            </AppText>
            <View style={[styles.dot, available && (selected ? styles.dotSelected : styles.dotAvailable)]} />
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Scrolls edge to edge, past the screen padding.
  scroll: {
    marginHorizontal: -Sizes.screenPadding,
  },
  row: {
    gap: 8,
    paddingHorizontal: Sizes.screenPadding,
  },
  day: {
    width: 60,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 4,
    borderRadius: Radius.md,
    backgroundColor: AppColors.surface,
    borderWidth: 1,
    borderColor: AppColors.divider,
  },
  selected: {
    backgroundColor: AppColors.primary,
    borderColor: AppColors.primary,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dotAvailable: {
    backgroundColor: AppColors.primary,
  },
  dotSelected: {
    backgroundColor: AppColors.accent,
  },
});
