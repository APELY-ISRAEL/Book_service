import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppColors } from '@/constants/colors';

import { AppText } from './app-text';

/** Spinner shown while a section loads from the API. */
export function LoadingState({ message }: { message?: string }) {
  return (
    <View style={styles.container} accessibilityRole="progressbar" accessibilityLabel={message ?? 'Chargement'}>
      <ActivityIndicator color={AppColors.primary} />
      {message && (
        <AppText variant="small" color="textMuted">
          {message}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 40,
  },
});
