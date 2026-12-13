import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { AppText } from '@/components/ui/app-text';
import { AppColors } from '@/constants/colors';
import { Radius, Sizes } from '@/constants/layout';

/** Official multicolor Google "G" (brand colors must not be changed). */
function GoogleIcon() {
  return (
    <Svg width={Sizes.icon} height={Sizes.icon} viewBox="0 0 24 24">
      <Path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <Path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <Path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.77.43 3.45 1.18 4.94l3.66-2.84z" />
      <Path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38z" />
    </Svg>
  );
}

type SocialLoginProps = {
  /** Wired when Google sign-in is integrated; until then the button explains it is coming. */
  onGoogle?: () => void;
};

/** "ou" separator + "Continuer avec Google", shown under the e-mail/password forms. */
export function SocialLogin({ onGoogle }: SocialLoginProps) {
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <View style={styles.container}>
      <View style={styles.separator}>
        <View style={styles.line} />
        <AppText variant="caption" color="textMuted">
          OU
        </AppText>
        <View style={styles.line} />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Continuer avec Google"
        onPress={() => (onGoogle ? onGoogle() : setNotice('La connexion avec Google sera bientôt disponible.'))}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
        <GoogleIcon />
        <AppText variant="button">Continuer avec Google</AppText>
      </Pressable>

      {notice && (
        <AppText variant="small" color="textMuted" style={styles.notice} accessibilityLiveRegion="polite">
          {notice}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  separator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  line: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: AppColors.divider,
  },
  button: {
    height: Sizes.button,
    borderRadius: Radius.xxl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 20,
    backgroundColor: AppColors.surface,
    borderWidth: 1.5,
    borderColor: AppColors.border,
  },
  pressed: {
    opacity: 0.85,
  },
  notice: {
    textAlign: 'center',
  },
});
