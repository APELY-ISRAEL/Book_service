import { createElement } from 'react';
import { BookOpen, Dumbbell, Scissors, Sparkles, Tag, type LucideIcon } from 'lucide-react-native';

const ICONS: [keyword: string, icon: LucideIcon][] = [
  ['coiff', Scissors],
  ['sport', Dumbbell],
  ['étude', BookOpen],
  ['soin', Sparkles],
];

/** Categories come from the API without an icon: picked from their name. */
export function getCategoryIcon(categoryName: string): LucideIcon {
  const name = categoryName.toLowerCase();
  return ICONS.find(([keyword]) => name.includes(keyword))?.[1] ?? Tag;
}

/** Renders the icon of a category (see `getCategoryIcon`). */
export function CategoryIcon({ name, size, color }: { name: string; size: number; color: string }) {
  return createElement(getCategoryIcon(name), { size, color });
}
