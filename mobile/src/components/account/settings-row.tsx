import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';

interface SettingsRowProps {
  icon: LucideIcon;
  label: string;
  description?: string;
  /** Text on the right, e.g. the current language. */
  value?: string;
  /** Turns the row into a switch. */
  enabled?: boolean;
  onToggle?: (enabled: boolean) => void;
  onPress?: () => void;
  danger?: boolean;
}

export function SettingsRow({ icon: Icon, label, description, value, enabled, onToggle, onPress, danger }: SettingsRowProps) {
  const isSwitch = onToggle !== undefined;

  const content = (
    <>
      <View style={[styles.icon, danger && styles.iconDanger]}>
        <Icon size={18} color={danger ? AppColors.error : AppColors.primary} />
      </View>
      <View style={styles.text}>
        <AppText variant="label" color={danger ? 'error' : 'text'}>
          {label}
        </AppText>
        {description && (
          <AppText variant="small" color="textMuted">
            {description}
          </AppText>
        )}
      </View>
      {value && (
        <AppText variant="small" color="textMuted">
          {value}
        </AppText>
      )}
      {isSwitch ? (
        <Switch
          accessibilityLabel={label}
          value={enabled}
          onValueChange={onToggle}
          trackColor={{ false: AppColors.border, true: AppColors.primary }}
          thumbColor={AppColors.surface}
        />
      ) : (
        onPress && <ChevronRight size={18} color={AppColors.textMuted} />
      )}
    </>
  );

  if (isSwitch || !onPress) return <View style={styles.row}>{content}</View>;

  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  pressed: {
    opacity: 0.6,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.surfaceSelected,
  },
  iconDanger: {
    backgroundColor: AppColors.errorSoft,
  },
  text: {
    flex: 1,
  },
});
