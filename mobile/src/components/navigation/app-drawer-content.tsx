import { router, usePathname, type Href } from 'expo-router';
import type { DrawerContentComponentProps } from 'expo-router/drawer';
import { Bell, Compass, LogOut, Settings, UserRound, type LucideIcon } from 'lucide-react-native';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { BrandMark } from '@/components/ui/brand-mark';
import { APP_NAME } from '@/constants/app';
import { AppColors } from '@/constants/colors';
import { useApiQuery } from '@/hooks/use-api-query';
import { useAuth } from '@/hooks/use-auth';
import { bookingService, isUpcoming, toAppointments } from '@/services/booking.service';
import { useNotifications } from '@/providers/notifications-provider';

import { DrawerLink } from './drawer-link';
import { DrawerNextAppointment } from './drawer-next-appointment';
import { DrawerProfile } from './drawer-profile';

interface MenuItem {
  label: string;
  icon: LucideIcon;
  href: Href;
  /** Also active on the sub-pages. */
  matchPrefix?: string;
}

// The client sections are in the bottom tabs: the menu only links back to them.
const SECTIONS: { title: string; items: MenuItem[] }[] = [
  {
    title: 'Mon compte',
    items: [
      { label: 'Mon profil', icon: UserRound, href: '/profile' },
      { label: 'Notifications', icon: Bell, href: '/settings/notifications' },
      { label: 'Paramètres', icon: Settings, href: '/settings' },
    ],
  },
  {
    title: 'Application',
    items: [{ label: 'Accueil', icon: Compass, href: '/client/explore', matchPrefix: '/client' }],
  },
];

export function AppDrawerContent({ navigation }: DrawerContentComponentProps) {
  const pathname = usePathname();
  const { user: authUser, signOut } = useAuth();
  const { unreadCount } = useNotifications();
  // The (app) layout only renders for a signed-in user.
  const user = authUser ?? { firstName: '', lastName: '', email: null };

  // Refreshed on each page change, so the counters follow what the user just did.
  const summary = useApiQuery(
    async () => {
      const { data } = await bookingService.listMine({ from: new Date().toISOString() });
      const upcoming = data
        .filter((booking) => isUpcoming({ booking }))
        .sort((a, b) => a.startAt.localeCompare(b.startAt));
      const [next] = await toAppointments(upcoming.slice(0, 1));
      return { upcomingCount: upcoming.length, next: next ?? null };
    },
    [pathname],
  );

  const go = (href: Href) => {
    navigation.closeDrawer();
    router.navigate(href);
  };

  const confirmSignOut = () =>
    Alert.alert('Se déconnecter ?', `Connecté en tant que ${user.firstName} ${user.lastName}.`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Se déconnecter',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/auth/login');
        },
      },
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
          email={user.email ?? ''}
          avatarUrl={authUser?.avatarUrl}
          upcomingCount={summary.data?.upcomingCount ?? 0}
          unreadCount={unreadCount}
          onPressProfile={() => go('/profile')}
        />

        {summary.data?.next && (
          <DrawerNextAppointment appointment={summary.data.next} onPress={() => go('/client/appointments')} />
        )}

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
        <DrawerLink label="Se déconnecter" icon={LogOut} danger onPress={confirmSignOut} />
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
