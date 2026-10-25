import { BookOpen, Check, MessageCircle, Scissors, type LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { AppText } from '@/components/ui/app-text';
import { AppColors, Shadows } from '@/constants/colors';
import { Radius } from '@/constants/layout';

const SLOTS = ['09:30', '10:00', '14:30', '16:00'];
const SELECTED_SLOT = '14:30';

const CATEGORIES: { label: string; icon: LucideIcon }[] = [
  { label: 'Coiffure', icon: Scissors },
  { label: 'Coaching', icon: MessageCircle },
  { label: "Espaces d'étude", icon: BookOpen },
];

/** Decorative preview of a booking (illustration only, hidden from screen readers). */
export function WelcomeHero() {
  return (
    <View style={styles.hero} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={260} height={260} style={styles.rings}>
        {[48, 88, 128].map((r, i) => (
          <Circle key={r} cx={130} cy={130} r={r} stroke={AppColors.textOnPrimary} strokeOpacity={0.16 - i * 0.04} strokeWidth={1.5} fill="none" />
        ))}
      </Svg>

      <View style={styles.liveBadge}>
        <View style={styles.liveDot} />
        <AppText variant="caption" color="textOnPrimary">
          En direct
        </AppText>
      </View>

      <View style={styles.slotCard}>
        <View style={styles.slotHeader}>
          <AppText variant="label">{'Coupe & brushing'}</AppText>
          <AppText variant="caption" color="textMuted">
            Jeu. 22 oct.
          </AppText>
        </View>
        <View style={styles.slots}>
          {SLOTS.map((slot) => {
            const selected = slot === SELECTED_SLOT;
            return (
              <View key={slot} style={[styles.slot, selected && styles.slotSelected]}>
                <AppText variant="label" color={selected ? 'textOnPrimary' : 'text'}>
                  {slot}
                </AppText>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.toast}>
        <View style={styles.toastIcon}>
          <Check size={18} strokeWidth={2.4} color={AppColors.textOnPrimary} />
        </View>
        <View style={styles.toastText}>
          <AppText variant="label">Créneau confirmé en 8 s</AppText>
          <AppText variant="caption" color="textMuted">
            Rappel doux prévu la veille
          </AppText>
        </View>
      </View>

      <View style={styles.categories}>
        {CATEGORIES.map(({ label, icon: Icon }) => (
          <View key={label} style={styles.category}>
            <Icon size={22} color={AppColors.textOnPrimary} />
            <AppText variant="caption" color="textOnPrimary" style={styles.categoryLabel}>
              {label}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: 330,
    borderRadius: Radius.xxl,
    backgroundColor: AppColors.primaryDark,
    overflow: 'hidden',
    padding: 20,
  },
  rings: {
    position: 'absolute',
    right: -70,
    top: -70,
  },
  liveBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: Radius.pill,
    backgroundColor: AppColors.onDarkBadge,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: AppColors.accent,
  },
  slotCard: {
    marginTop: 14,
    padding: 16,
    borderRadius: Radius.xl,
    backgroundColor: AppColors.surface,
  },
  slotHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  slots: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  slot: {
    flex: 1,
    height: 36,
    borderRadius: Radius.sm,
    backgroundColor: AppColors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotSelected: {
    backgroundColor: AppColors.primary,
  },
  toast: {
    position: 'absolute',
    left: 44,
    right: 20,
    top: 146,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: Radius.lg,
    backgroundColor: AppColors.surfaceSelected,
    boxShadow: Shadows.floating,
  },
  toastIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: AppColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toastText: {
    flex: 1,
    gap: 2,
  },
  categories: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
    flexDirection: 'row',
    gap: 8,
  },
  category: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: Radius.md,
    backgroundColor: AppColors.onDarkSubtle,
  },
  categoryLabel: {
    textAlign: 'center',
  },
});
