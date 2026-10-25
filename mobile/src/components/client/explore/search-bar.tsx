import { Search, SlidersHorizontal } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { TextField } from '@/components/ui/text-field';
import { AppColors } from '@/constants/colors';
import { Radius, Sizes } from '@/constants/layout';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  /** Filter button: only the services free today. */
  todayOnly: boolean;
  onToggleTodayOnly: () => void;
}

export function SearchBar({ value, onChange, todayOnly, onToggleTodayOnly }: SearchBarProps) {
  return (
    <View style={styles.row}>
      <TextField
        icon={Search}
        placeholder="Coiffeur, coach sportif, salle BU…"
        accessibilityLabel="Rechercher une prestation"
        value={value}
        onChangeText={onChange}
        returnKeyType="search"
        autoCorrect={false}
        containerStyle={styles.field}
      />
      <Pressable
        accessibilityRole="switch"
        accessibilityLabel="Disponibles aujourd'hui uniquement"
        accessibilityState={{ checked: todayOnly }}
        onPress={onToggleTodayOnly}
        style={[styles.filter, todayOnly && styles.filterOn]}>
        <SlidersHorizontal size={Sizes.icon} color={todayOnly ? AppColors.textOnPrimary : AppColors.primary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  field: {
    flex: 1,
  },
  filter: {
    width: Sizes.input,
    height: Sizes.input,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.md,
    backgroundColor: AppColors.surfaceSelected,
  },
  filterOn: {
    backgroundColor: AppColors.primary,
  },
});
