import { CalendarCheck } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';

/** Square app icon used next to the app name or a screen title. */
export function BrandMark() {
  return (
    <View style={styles.mark}>
      <CalendarCheck size={20} color={AppColors.textOnPrimary} />
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    backgroundColor: AppColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
