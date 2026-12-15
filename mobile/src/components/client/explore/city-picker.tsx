import { Check, MapPin } from 'lucide-react-native';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { AppColors } from '@/constants/colors';
import { Radius, Sizes } from '@/constants/layout';

interface CityPickerProps {
  visible: boolean;
  /** Cities where partner shops take bookings, with their number of prestations. */
  cities: { name: string; count: number }[];
  value: string | null;
  onChange: (city: string | null) => void;
  onClose: () => void;
}

/** Bottom sheet listing the cities covered by the platform. */
export function CityPicker({ visible, cities, value, onChange, onClose }: CityPickerProps) {
  const { bottom } = useSafeAreaInsets();
  const options = [{ name: null, label: 'Toutes les villes', count: cities.reduce((t, c) => t + c.count, 0) }, ...cities.map((c) => ({ name: c.name, label: c.name, count: c.count }))];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Fermer" />
      <View style={[styles.sheet, { paddingBottom: bottom + 16 }]}>
        <View style={styles.handle} />
        <AppText variant="title">Villes disponibles</AppText>
        <AppText variant="small" color="textMuted" style={styles.hint}>
          Les villes où des établissements partenaires prennent des réservations.
        </AppText>
        <ScrollView style={styles.list}>
          {options.map((option) => {
            const selected = option.name === value;
            return (
              <Pressable
                key={option.label}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => {
                  onChange(option.name);
                  onClose();
                }}
                style={({ pressed }) => [styles.row, selected && styles.rowSelected, pressed && styles.pressed]}>
                <MapPin size={18} color={selected ? AppColors.primary : AppColors.textMuted} />
                <AppText variant="bodyStrong" color={selected ? 'primary' : 'text'} style={styles.flex}>
                  {option.label}
                </AppText>
                <AppText variant="small" color="textMuted">
                  {option.count} prestation{option.count > 1 ? 's' : ''}
                </AppText>
                {selected && <Check size={18} color={AppColors.primary} />}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: AppColors.backdrop,
  },
  sheet: {
    maxHeight: '70%',
    paddingHorizontal: Sizes.screenPadding,
    paddingTop: 10,
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
    backgroundColor: AppColors.surface,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    marginBottom: 14,
    backgroundColor: AppColors.divider,
  },
  hint: {
    marginTop: 4,
    marginBottom: 12,
  },
  list: {
    flexGrow: 0,
  },
  row: {
    minHeight: Sizes.touch + 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    borderRadius: Radius.md,
  },
  rowSelected: {
    backgroundColor: AppColors.surfaceSelected,
  },
  pressed: {
    opacity: 0.7,
  },
  flex: {
    flex: 1,
  },
});
