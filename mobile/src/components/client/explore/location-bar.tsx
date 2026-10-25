import { ChevronDown, MapPin } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';

interface LocationBarProps {
  city: string;
  /** Free slots around the user today. */
  availableCount: number;
  onPressCity: () => void;
}

export function LocationBar({ city, availableCount, onPressCity }: LocationBarProps) {
  return (
    <View style={styles.row}>
      <Pressable accessibilityRole="button" accessibilityHint="Changer de ville" onPress={onPressCity} style={styles.flex}>
        <View style={styles.inline}>
          <MapPin size={14} color={AppColors.warning} />
          <AppText variant="caption" color="textMuted">
            Autour de vous
          </AppText>
        </View>
        <View style={styles.inline}>
          <AppText variant="title">{city}</AppText>
          <ChevronDown size={18} color={AppColors.text} />
        </View>
      </Pressable>

      <View style={styles.available}>
        <View style={styles.dot} />
        <AppText variant="caption" color="primary">
          {availableCount}+ dispos
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  flex: {
    flex: 1,
    gap: 2,
  },
  inline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  available: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    backgroundColor: AppColors.surfaceSelected,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: AppColors.warning,
  },
});
