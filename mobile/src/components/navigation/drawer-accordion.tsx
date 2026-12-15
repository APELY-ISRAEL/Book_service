import { ChevronDown, type LucideIcon } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { AppColors } from '@/constants/colors';
import { Radius, Sizes } from '@/constants/layout';

interface DrawerAccordionProps {
  label: string;
  icon: LucideIcon;
  children: ReactNode;
}

/** Menu entry that unfolds its sub-links underneath. */
export function DrawerAccordion({ label, icon: Icon, children }: DrawerAccordionProps) {
  const [open, setOpen] = useState(false);

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={({ pressed }) => [styles.header, pressed && styles.pressed]}>
        <Icon size={Sizes.icon} color={AppColors.text} />
        <AppText variant="label" style={styles.label}>
          {label}
        </AppText>
        <ChevronDown size={18} color={AppColors.textMuted} style={open && styles.chevronOpen} />
      </Pressable>
      {open && <View style={styles.items}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 14,
    borderRadius: Radius.md,
  },
  pressed: {
    opacity: 0.7,
  },
  label: {
    flex: 1,
  },
  chevronOpen: {
    transform: [{ rotate: '180deg' }],
  },
  items: {
    marginLeft: 24,
    paddingLeft: 8,
    borderLeftWidth: 2,
    borderLeftColor: AppColors.divider,
  },
});
