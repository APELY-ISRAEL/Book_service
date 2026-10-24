import { Briefcase, GraduationCap, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';

import type { RoleName } from '@/types/auth';

const ROLE_OPTIONS: { value: RoleName; title: string; icon: LucideIcon }[] = [
  { value: 'CLIENT', title: 'Particulier', icon: GraduationCap },
  { value: 'PROPRIETAIRE', title: 'Professionnel', icon: Briefcase },
];

interface RolePickerProps {
  value: RoleName;
  onChange: (role: RoleName) => void;
}

/** "Je suis" : CLIENT or PROPRIETAIRE, the two signup roles of the API. */
export function RolePicker({ value, onChange }: RolePickerProps) {
  return (
    <View style={styles.container}>
      <AppText variant="label" nativeID="role-label">
        Je suis
      </AppText>
      <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabelledBy="role-label">
        {ROLE_OPTIONS.map(({ value: role, title, icon: Icon }) => {
          const selected = value === role;
          return (
            <Pressable
              key={role}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={title}
              onPress={() => onChange(role)}
              style={({ pressed }) => [styles.card, selected && styles.selected, pressed && styles.pressed]}>
              <Icon size={26} color={selected ? AppColors.primary : AppColors.textMuted} />
              <AppText variant="label">{title}</AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  card: {
    flex: 1,
    minHeight: 80,
    padding: 14,
    gap: 8,
    borderRadius: Radius.lg,
    borderWidth: 2,
    borderColor: AppColors.border,
    backgroundColor: AppColors.surface,
  },
  selected: {
    borderColor: AppColors.primary,
    backgroundColor: AppColors.surfaceSelected,
  },
  pressed: {
    opacity: 0.85,
  },
});
