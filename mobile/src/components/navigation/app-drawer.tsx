import { Drawer } from 'expo-router/drawer';

import { AppColors } from '@/constants/colors';

import { AppDrawerContent } from './app-drawer-content';

/** Menu sliding from the left: account pages on top of the client tabs. */
export function AppDrawer() {
  return (
    <Drawer
      drawerContent={(props) => <AppDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: 'front',
        overlayColor: AppColors.backdrop,
        drawerStyle: { width: 310, backgroundColor: AppColors.surface },
      }}>
      <Drawer.Screen name="client" />
      <Drawer.Screen name="profile" />
      <Drawer.Screen name="settings" />
    </Drawer>
  );
}
