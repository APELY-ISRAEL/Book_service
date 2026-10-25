import { router, usePathname, type Href } from 'expo-router';
import type { DrawerContentComponentProps } from 'expo-router/drawer';
import { Compass, LogOut, Settings, UserRound, type LucideIcon } from 'lucide-react-native';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { BrandMark } from '@/components/ui/brand-mark';
import { APP_NAME } from '@/constants/app';
import { AppColors } from '@/constants/colors';
// API — import { useAuth } from '@/hooks/use-auth';
import { getUpcomingAppointments } from '@/mocks/bookings';
import { CURRENT_USER } from '@/mocks/user';
import { NOTIFICATIONS } from '@/mocks/notifications';

import { DrawerLink } from './drawer-link';
import { DrawerNextAppointment } from './drawer-next-appointment';
import { DrawerProfile } from './drawer-profile';

interface MenuItem {
  label: string;
  icon: LucideIcon;
  href: Href;
  /** Also active on the sub-pages (`/settings/password`…). */
  matchPrefix?: string;
}

// The client sections are in the bottom tabs: the menu only links back to them.
const SECTIONS: { title: string; items: MenuItem[] }[] = [
  {
    title: 'Mon compte',
    items: [
      { label: 'Mon profil', icon: UserRound, href: '/profile' },
      { label: 'Paramètres', icon: Settings, href: '/settings', matchPrefix: '/settings' },
    ],
  },
  {
    title: 'Application',
    items: [{ label: 'Accueil', icon: Compass, href: '/client/explore', matchPrefix: '/client' }],
  },
];

export function AppDrawerContent({ navigation }: DrawerContentComponentProps) {
  const pathname = usePathname();
  // API — const { user, signOut } = useAuth();
  const user = CURRENT_USER;
  const upcoming = getUpcomingAppointments();
  const unreadCount = NOTIFICATIONS.filter((n) => !n.isRead).length;

  const go = (href: Href) => {
    navigation.closeDrawer();
    router.navigate(href);
  };

  const signOut = () =>
    Alert.alert('Se déconnecter ?', `Connecté en tant que ${user.firstName} ${user.lastName}.`, [
      { text: 'Annuler', style: 'cancel' },
      // API — onPress: async () => { await signOut(); router.replace('/auth/welcome'); }
      { text: 'Se déconnecter', style: 'destructive', onPress: () => router.replace('/auth/welcome') },
    ]);

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.brand}>
          <BrandMark />
          <AppText variant="title">{APP_NAME}</AppText>
        </View>

        <DrawerProfile
          firstName={user.firstName}
          lastName={user.lastName}
          email={user.email}
          upcomingCount={upcoming.length}
          unreadCount={unreadCount}
          onPressProfile={() => go('/profile')}
        />

        {upcoming[0] && <DrawerNextAppointment appointment={upcoming[0]} onPress={() => go('/client/appointments')} />}

        {SECTIONS.map((section) => (
          <View key={section.title} style={styles.section}>
            <AppText variant="caption" color="textMuted" style={styles.sectionTitle}>
              {section.title.toUpperCase()}
            </AppText>
            {section.items.map((item) => (
              <DrawerLink
                key={item.label}
                label={item.label}
                icon={item.icon}
                active={item.matchPrefix ? pathname.startsWith(item.matchPrefix) : pathname === item.href}
                onPress={() => go(item.href)}
              />
            ))}
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <DrawerLink label="Se déconnecter" icon={LogOut} danger onPress={signOut} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: AppColors.surface,
  },
  content: {
    padding: 20,
    gap: 22,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  section: {
    gap: 2,
  },
  sectionTitle: {
    marginBottom: 6,
    marginLeft: 14,
    letterSpacing: 0.6,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: AppColors.divider,
  },
});
