import { Check, Circle } from 'lucide-react-native';
import { View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { AppColors } from '@/constants/colors';
import { passwordStrengthStyles as styles } from '@/styles/auth/password-strength.styles';
import { PASSWORD_RULES } from '@/validation/fields';

const STRENGTH_LABELS = ['Très faible', 'Très faible', 'Faible', 'Moyen', 'Bon', 'Robuste'];

/** Live meter: one segment and one chip per API password rule. */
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
              <Check size={14} strokeWidth={3} color={AppColors.primary} />
            ) : (
              <Circle size={14} color={AppColors.textMuted} />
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
