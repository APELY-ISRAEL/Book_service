import { LayoutGrid } from 'lucide-react-native';
import { ScrollView, StyleSheet } from 'react-native';

import { getCategoryIcon } from '@/components/client/category-icon';
import { Chip } from '@/components/ui/chip';
import { Sizes } from '@/constants/layout';
import type { Category } from '@/types/catalog';

interface CategoryFilterProps {
  categories: Category[];
  /** `null` = every category. */
  value: string | null;
  onChange: (categoryId: string | null) => void;
}

export function CategoryFilter({ categories, value, onChange }: CategoryFilterProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll} contentContainerStyle={styles.row}>
      <Chip label="Tous" icon={LayoutGrid} selected={value === null} onPress={() => onChange(null)} />
      {categories.map((category) => (
        <Chip
          key={category.id}
          label={category.name}
          icon={getCategoryIcon(category.name)}
          selected={value === category.id}
          onPress={() => onChange(category.id)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Scrolls edge to edge, past the screen padding.
  scroll: {
    marginHorizontal: -Sizes.screenPadding,
  },
  row: {
    gap: 8,
    paddingHorizontal: Sizes.screenPadding,
  },
});
