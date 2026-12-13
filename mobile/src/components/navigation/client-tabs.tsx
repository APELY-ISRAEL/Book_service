import { Tabs } from 'expo-router';
import { CalendarPlus, Compass, Ticket, type LucideIcon } from 'lucide-react-native';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppColors, Shadows } from '@/constants/colors';
import { Radius } from '@/constants/layout';
import { FontFamily } from '@/constants/typography';

const TABS: { name: string; title: string; icon: LucideIcon }[] = [
  { name: 'explore', title: 'Explorer', icon: Compass },
  { name: 'book', title: 'Réserver', icon: CalendarPlus },
  { name: 'appointments', title: 'Mes RDV', icon: Ticket },
];

export function ClientTabs() {
  // The bar grows with the gesture / button area of the phone instead of hiding under it.
  const { bottom } = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        // Active tab: brand blue icon and label; the others stay grey.
        tabBarActiveTintColor: AppColors.primary,
        tabBarInactiveTintColor: AppColors.borderInput,
        tabBarLabelStyle: styles.label,
        tabBarStyle: [styles.bar, { height: 70 + bottom, paddingBottom: bottom + 8 }],
        sceneStyle: styles.scene,
      }}>
      {TABS.map(({ name, title, icon: Icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{ title, tabBarIcon: ({ color, size, focused }) => <Icon color={color} size={size} strokeWidth={focused ? 2.6 : 2} /> }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  // Rounded top corners: the app background shows around them (light theme forced in AppProviders).
  bar: {
    paddingTop: 8,
    paddingHorizontal: 8,
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
    borderTopWidth: 0,
    backgroundColor: AppColors.surface,
    boxShadow: Shadows.tabBar,
  },
  label: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
  },
  scene: {
    backgroundColor: AppColors.background,
  },
});
