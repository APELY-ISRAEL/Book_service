import { StyleSheet, View } from 'react-native';

import { BrandLogo } from '@/components/onboarding/brand-logo';
import { Sizes } from '@/constants/layout';

export function WelcomeHeader() {
  return (
    <View style={styles.header}>
      <BrandLogo />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: Sizes.touch,
    justifyContent: 'center',
    marginBottom: 16,
  },
});
