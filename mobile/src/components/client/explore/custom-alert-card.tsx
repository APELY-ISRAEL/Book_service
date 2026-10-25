import { BellPlus, CircleCheck } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';

interface CustomAlertCardProps {
  active: boolean;
  onActivate: () => void;
}

/** Proposé : be notified when a matching slot opens. */
export function CustomAlertCard({ active, onActivate }: CustomAlertCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.icon}>
        {active ? (
          <CircleCheck size={22} color={AppColors.primary} />
        ) : (
          <BellPlus size={22} color={AppColors.primary} />
        )}
      </View>
      <View style={styles.flex}>
        <AppText variant="label">{active ? 'Alerte activée' : 'Besoin d’un créneau sur mesure ?'}</AppText>
        <AppText variant="small" color="textMuted">
          {active ? 'Vous serez prévenu dans Rappels.' : 'Activez une alerte pour être notifié.'}
        </AppText>
      </View>
      {!active && <Button title="Créer" variant="outline" size="medium" onPress={onActivate} style={styles.button} />}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: Radius.xl,
    backgroundColor: AppColors.surfaceSelected,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.surface,
  },
  flex: {
    flex: 1,
    gap: 2,
  },
  button: {
    height: 40,
    paddingHorizontal: 14,
  },
});
