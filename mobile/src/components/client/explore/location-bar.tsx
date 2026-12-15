import { ChevronDown, MapPin } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { AppColors } from '@/constants/colors';

interface LocationBarProps {
  /** Selected city, or null for all the cities. */
  city: string | null;
  onPressCity: () => void;
}

export function LocationBar({ city, onPressCity }: LocationBarProps) {
  return (
    <Pressable accessibilityRole="button" accessibilityHint="Voir les villes disponibles" onPress={onPressCity} style={styles.root}>
      <View style={styles.inline}>
        <MapPin size={14} color={AppColors.warning} />
        <AppText variant="caption" color="textMuted">
          Autour de vous
        </AppText>
      </View>
      <View style={styles.inline}>
        <AppText variant="title">{city ?? 'Toutes les villes'}</AppText>
        <ChevronDown size={18} color={AppColors.text} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'flex-start',
    gap: 2,
  },
  inline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
});
