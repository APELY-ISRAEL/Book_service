import { CalendarCheck } from 'lucide-react-native';
import { View, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { AppColors } from '@/constants/colors';
import { APP_NAME } from '@/constants/app';
import { Radius } from '@/constants/layout';

export function BrandLogo() {
  return (
    <View style={styles.row} accessibilityRole="header" accessibilityLabel={APP_NAME}>
      <View style={styles.mark}>
        <CalendarCheck size={20} color={AppColors.textOnPrimary} />
      </View>
      <AppText variant="title">{APP_NAME}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mark: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    backgroundColor: AppColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
