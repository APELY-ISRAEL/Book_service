import { BellPlus, CircleCheck } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';

interface SlotAlertCardProps {
  active: boolean;
  loading?: boolean;
  onActivate: () => void;
}

/** `POST /me/slot-alerts`: be notified when a slot of this service frees up. */
export function SlotAlertCard({ active, loading = false, onActivate }: SlotAlertCardProps) {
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
        <AppText variant="label">{active ? 'Alerte activée' : 'Aucun créneau qui vous convient ?'}</AppText>
        <AppText variant="small" color="textMuted">
          {active
            ? 'Vous serez prévenu dans Rappels dès qu’un créneau se libère.'
            : 'Soyez prévenu dès qu’un créneau se libère dans les 14 jours.'}
        </AppText>
      </View>
      {!active && <Button
          title="Créer"
          variant="outline"
          size="medium"
          loading={loading}
          onPress={onActivate}
          style={styles.button}
        />}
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
