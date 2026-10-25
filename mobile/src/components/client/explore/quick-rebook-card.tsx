import { ArrowRight, History, Zap } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Tag } from '@/components/ui/tag';
import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';
import type { Appointment } from '@/types/booking';

interface QuickRebookCardProps {
  appointment: Appointment;
  onRebook: () => void;
}

/** « Réservation rapide »: book again the last completed service. */
export function QuickRebookCard({ appointment: { offer }, onRebook }: QuickRebookCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.icon}>
          <History size={22} color={AppColors.textOnPrimary} />
        </View>
        <View style={styles.flex}>
          <AppText variant="caption" color="accent">
            RÉSERVATION RAPIDE
          </AppText>
          <AppText variant="title" color="textOnPrimary" numberOfLines={1}>
            {offer.service.name}
          </AppText>
          <AppText variant="small" color="textOnPrimary" numberOfLines={1} style={styles.muted}>
            {offer.shop.name}
          </AppText>
        </View>
        <Tag label="Habituel" tone="warning" />
      </View>

      <View style={styles.row}>
        <View style={[styles.inline, styles.flex]}>
          <Zap size={14} color={AppColors.accent} />
          <AppText variant="caption" color="textOnPrimary">
            Replanifier en 1 clic
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={onRebook}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
          <AppText variant="label" color="primaryDark">
            Reprendre
          </AppText>
          <ArrowRight size={16} color={AppColors.primaryDark} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 16,
    padding: 16,
    borderRadius: Radius.xl,
    backgroundColor: AppColors.primaryDark,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.onDarkSubtle,
  },
  flex: {
    flex: 1,
  },
  muted: {
    opacity: 0.75,
  },
  inline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 44,
    paddingHorizontal: 18,
    borderRadius: Radius.md,
    backgroundColor: AppColors.surface,
  },
  pressed: {
    opacity: 0.85,
  },
});
