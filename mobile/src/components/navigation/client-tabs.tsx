import { Tabs } from 'expo-router';
import { BellRing, CalendarPlus, Compass, Ticket, type LucideIcon } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { AppColors, Shadows } from '@/constants/colors';
import { Radius } from '@/constants/layout';
import { FontFamily } from '@/constants/typography';

const TABS: { name: string; title: string; icon: LucideIcon }[] = [
  { name: 'explore', title: 'Explorer', icon: Compass },
  { name: 'book', title: 'Réserver', icon: CalendarPlus },
  { name: 'appointments', title: 'Mes RDV', icon: Ticket },
  { name: 'reminders', title: 'Rappels', icon: BellRing },
];

export function ClientTabs() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: AppColors.primary,
        tabBarInactiveTintColor: AppColors.textMuted,
        tabBarLabelStyle: styles.label,
        tabBarStyle: styles.bar,
        sceneStyle: styles.scene,
      }}>
      {TABS.map(({ name, title, icon: Icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{ title, tabBarIcon: ({ color, size }) => <Icon color={color} size={size} /> }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  // Rounded top corners: the app background shows around them (see AppProviders).
  bar: {
    height: 72,
    paddingTop: 8,
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
    borderTopWidth: 0,
    backgroundColor: AppColors.surface,
    boxShadow: Shadows.tabBar,
  },
  label: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
  },
  scene: {
    backgroundColor: AppColors.background,
  },
});
