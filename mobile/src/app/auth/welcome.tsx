import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Bell, CalendarCheck, Search, ShieldCheck, type LucideIcon } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { AppText } from '@/components/ui/app-text';
import { APP_NAME } from '@/constants/app';
import { AppColors } from '@/constants/colors';
import { Radius, Sizes } from '@/constants/layout';
import { FontFamily } from '@/constants/typography';

const FEATURES: { label: string; icon: LucideIcon }[] = [
  { label: 'Les créneaux réellement libres, en direct', icon: Search },
  { label: 'Un rappel la veille de chaque rendez-vous', icon: Bell },
  { label: 'Sans prépaiement, annulation sans frais', icon: ShieldCheck },
];

/** First launch: shown after the intro until an account is created. */
export default function WelcomeScreen() {
  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="welcome-bg" x1="0" y1="0" x2="0.35" y2="1">
            <Stop offset="0" stopColor={AppColors.primaryDark} />
            <Stop offset="1" stopColor={AppColors.primary} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#welcome-bg)" />
      </Svg>

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.brand} accessibilityRole="header" accessibilityLabel={APP_NAME}>
            <View style={styles.mark}>
              <CalendarCheck size={22} color={AppColors.primary} />
            </View>
            <AppText variant="title" color="textOnPrimary" style={styles.brandName}>
              {APP_NAME}
            </AppText>
          </View>

          <AppText color="textOnPrimary" style={styles.title} accessibilityRole="header">
            Réservez en quelques secondes, l&apos;esprit tranquille.
          </AppText>
          <AppText style={styles.subtitle}>
            Coiffure, coaching, espaces d&apos;étude : trouvez un créneau libre, soyez prévenu la veille, annulez en un clic.
          </AppText>

          <View style={styles.features}>
            {FEATURES.map(({ label, icon: Icon }) => (
              <View key={label} style={styles.feature}>
                <Icon size={22} color={AppColors.textOnPrimary} strokeWidth={1.8} />
                <AppText color="textOnPrimary" style={styles.featureLabel}>
                  {label}
                </AppText>
              </View>
            ))}
          </View>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/auth/register')}
              style={({ pressed }) => [styles.button, styles.primary, pressed && styles.pressed]}>
              <AppText variant="button" color="primaryDark">
                Créer un compte
              </AppText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/auth/login')}
              style={({ pressed }) => [styles.button, styles.secondary, pressed && styles.pressed]}>
              <AppText variant="button" color="textOnPrimary">
                J&apos;ai déjà un compte
              </AppText>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: AppColors.primaryDark,
  },
  safe: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: Sizes.screenPadding,
    paddingTop: 36,
    paddingBottom: 24,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  mark: {
    width: 44,
    height: 44,
    borderRadius: Radius.sm,
    backgroundColor: AppColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 20,
    lineHeight: 26,
  },
  title: {
    marginTop: 'auto',
    paddingTop: 48,
    fontFamily: FontFamily.extraBold,
    fontSize: 38,
    lineHeight: 44,
    letterSpacing: -1,
  },
  subtitle: {
    marginTop: 14,
    fontSize: 16,
    lineHeight: 24,
    color: AppColors.accent,
  },
  features: {
    marginTop: 36,
    gap: 18,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  featureLabel: {
    flex: 1,
  },
  actions: {
    marginTop: 'auto',
    paddingTop: 48,
    gap: 14,
  },
  button: {
    height: Sizes.input,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  primary: {
    backgroundColor: AppColors.surface,
  },
  secondary: {
    borderWidth: 1.5,
    borderColor: AppColors.onDarkBorder,
  },
  pressed: {
    opacity: 0.85,
  },
});
