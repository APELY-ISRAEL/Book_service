import { Zap } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Avatar } from '@/components/ui/avatar';
import { AppColors } from '@/constants/colors';
import { Radius, Sizes } from '@/constants/layout';
import type { Staff } from '@/types/catalog';

interface StaffPickerProps {
  staff: Staff[];
  /** `null` = no preference, the first available professional. */
  value: string | null;
  onChange: (staffId: string | null) => void;
}

export function StaffPicker({ staff, value, onChange }: StaffPickerProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll} contentContainerStyle={styles.row}>
      {staff.map((person) => {
        const selected = value === person.id;
        const [firstName, lastName = ' '] = person.name.split(' ');
        return (
          <Option key={person.id} selected={selected} onPress={() => onChange(person.id)}>
            <Avatar firstName={firstName} lastName={lastName} size={52} />
            <AppText variant="label" color={selected ? 'primary' : 'text'} numberOfLines={1}>
              Avec {person.name}
            </AppText>
            <AppText variant="caption" color="textMuted" numberOfLines={1}>
              {person.role}
            </AppText>
          </Option>
        );
      })}

      <Option selected={value === null} onPress={() => onChange(null)}>
        <View style={styles.anyone}>
          <Zap size={22} color={AppColors.textOnPrimary} />
        </View>
        <AppText variant="label" color={value === null ? 'primary' : 'text'} numberOfLines={1}>
          Sans préférence
        </AppText>
        <AppText variant="caption" color="textMuted">
          Plus rapide
        </AppText>
      </Option>
    </ScrollView>
  );
}

function Option({ selected, onPress, children }: { selected: boolean; onPress: () => void; children: ReactNode }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.option, selected && styles.selected]}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Scrolls edge to edge, past the screen padding.
  scroll: {
    marginHorizontal: -Sizes.screenPadding,
  },
  row: {
    gap: 10,
    paddingHorizontal: Sizes.screenPadding,
  },
  option: {
    width: 128,
    alignItems: 'center',
    gap: 4,
    padding: 12,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: AppColors.divider,
    backgroundColor: AppColors.surface,
  },
  selected: {
    borderColor: AppColors.primary,
    backgroundColor: AppColors.surfaceSelected,
  },
  anyone: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.primary,
  },
});
