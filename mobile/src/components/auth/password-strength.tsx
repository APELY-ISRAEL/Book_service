import { Check, Circle } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';
import { PASSWORD_RULES } from '@/validation/fields';

const STRENGTH_LABELS = ['Très faible', 'Très faible', 'Faible', 'Moyen', 'Bon', 'Robuste'];

export function PasswordStrength({ password }: { password: string }) {
  const results = PASSWORD_RULES.map((rule) => ({ ...rule, ok: rule.test(password) }));
  const score = results.filter((r) => r.ok).length;

  return (
    <View style={styles.container}>
      <View style={styles.segments} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {results.map((r, i) => (
          <View key={r.id} style={[styles.segment, i < score && styles.segmentOn]} />
        ))}
      </View>

      <View style={styles.header}>
        <AppText variant="caption" color="textMuted">
          Force du mot de passe
        </AppText>
        <AppText variant="caption" accessibilityLiveRegion="polite">
          {STRENGTH_LABELS[score]}
        </AppText>
      </View>

      <View style={styles.criteria}>
        {results.map((r) => (
          <View
            key={r.id}
            style={[styles.chip, r.ok && styles.chipOk]}
            accessibilityLabel={`${r.label} : ${r.ok ? 'respecté' : 'non respecté'}`}>
            {r.ok ? (
              <Check size={12} strokeWidth={3} color={AppColors.primary} />
            ) : (
              <Circle size={12} color={AppColors.textMuted} />
            )}
            <AppText variant="caption" color={r.ok ? 'text' : 'textMuted'}>
              {r.label}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  segments: {
    flexDirection: 'row',
    gap: 6,
  },
  segment: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: AppColors.divider,
  },
  segmentOn: {
    backgroundColor: AppColors.primary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  criteria: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 26,
    paddingHorizontal: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: AppColors.border,
    backgroundColor: AppColors.surface,
  },
  chipOk: {
    borderColor: AppColors.surfaceSelected,
    backgroundColor: AppColors.surfaceSelected,
  },
});
