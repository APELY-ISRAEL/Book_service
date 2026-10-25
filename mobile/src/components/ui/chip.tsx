import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';

import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';

import { AppText } from './app-text';

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: LucideIcon;
}

/** Selectable pill, e.g. a filter. */
export function Chip({ label, selected, onPress, icon: Icon }: ChipProps) {
  const color = selected ? AppColors.textOnPrimary : AppColors.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, selected && styles.selected, pressed && styles.pressed]}>
      {Icon && <Icon size={16} color={color} />}
      <AppText variant="label" color={selected ? 'textOnPrimary' : 'text'}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingHorizontal: 16,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: AppColors.border,
    backgroundColor: AppColors.surface,
  },
  selected: {
    borderColor: AppColors.primary,
    backgroundColor: AppColors.primary,
  },
  pressed: {
    opacity: 0.85,
  },
});
