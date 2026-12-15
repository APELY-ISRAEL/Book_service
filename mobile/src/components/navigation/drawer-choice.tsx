import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { AppColors } from '@/constants/colors';
import { Sizes } from '@/constants/layout';

interface DrawerChoiceProps<T extends string> {
  label: string;
  icon: LucideIcon;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  note?: string;
}

/** Setting chosen directly in the menu, e.g. the language. */
export function DrawerChoice<T extends string>({ label, icon: Icon, options, value, onChange, note }: DrawerChoiceProps<T>) {
  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Icon size={Sizes.icon} color={AppColors.text} />
        <AppText variant="label">{label}</AppText>
      </View>
      <SegmentedControl options={options} value={value} onChange={onChange} />
      {note && (
        <AppText variant="small" color="textMuted">
          {note}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
});
