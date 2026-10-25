import { Bell, CalendarX, Clock, type LucideIcon } from 'lucide-react-native';
import { View, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { AppColors } from '@/constants/colors';


const FEATURES: { label: string; icon: LucideIcon }[] = [
  { label: 'Alertes douces la veille', icon: Bell },
  { label: 'Annulation en 1 clic', icon: CalendarX },
  { label: 'Zéro attente', icon: Clock },
];

export function FeatureHighlights() {
  return (
    <View style={styles.row}>
      {FEATURES.map(({ label, icon: Icon }) => (
        <View key={label} style={styles.item}>
          <View style={styles.icon}>
            <Icon size={20} color={AppColors.primary} />
          </View>
          <AppText variant="caption" style={styles.label}>
            {label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
    marginBottom: 24,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: AppColors.surfaceSelected,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    textAlign: 'center',
  },
});
