import { Pressable, StyleSheet, View } from 'react-native';

import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';

import { AppText } from './app-text';

interface SegmentOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  return (
    <View style={styles.track} accessibilityRole="tablist">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[styles.segment, selected && styles.selected]}>
            <AppText variant="label" color={selected ? 'textOnPrimary' : 'textMuted'}>
              {option.label}
            </AppText>
            {option.count !== undefined && (
              <View style={[styles.count, selected && styles.countSelected]}>
                <AppText variant="caption" color={selected ? 'primary' : 'textMuted'}>
                  {option.count}
                </AppText>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: Radius.pill,
    backgroundColor: AppColors.surfaceSelected,
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 44,
    borderRadius: Radius.pill,
  },
  selected: {
    backgroundColor: AppColors.primary,
  },
  count: {
    minWidth: 22,
    paddingHorizontal: 6,
    borderRadius: Radius.pill,
    alignItems: 'center',
    backgroundColor: AppColors.surface,
  },
  countSelected: {
    backgroundColor: AppColors.accent,
  },
});
