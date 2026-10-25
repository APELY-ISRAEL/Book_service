import Constants from 'expo-constants';
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { APP_NAME } from '@/constants/app';

export function AppVersion() {
  return (
    <AppText variant="caption" color="textMuted" style={styles.text}>
      {APP_NAME} · version {Constants.expoConfig?.version ?? '1.0.0'}
    </AppText>
  );
}

const styles = StyleSheet.create({
  text: {
    textAlign: 'center',
  },
});
