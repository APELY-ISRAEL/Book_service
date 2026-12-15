import { router, usePathname, type Href } from 'expo-router';
import type { DrawerContentComponentProps } from 'expo-router/drawer';
import {
  Bell,
  CalendarDays,
  FileText,
  Globe,
  LifeBuoy,
  Lock,
  LogOut,
  Moon,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppVersion } from '@/components/account/app-version';
import { AppText } from '@/components/ui/app-text';
import { BrandMark } from '@/components/ui/brand-mark';
import { IconButton } from '@/components/ui/icon-button';
import { APP_NAME } from '@/constants/app';
import { AppColors } from '@/constants/colors';
import { useAuth } from '@/hooks/use-auth';

import { DrawerAccordion } from './drawer-accordion';
import { DrawerChoice } from './drawer-choice';
import { DrawerLink } from './drawer-link';
import { DrawerProfile } from './drawer-profile';

/** Menu sliding from the left: the account and all the settings, laid out directly. */
export function AppDrawerContent({ navigation }: DrawerContentComponentProps) {
  const pathname = usePathname();
  const { user: authUser, signOut } = useAuth();
  // Shown only for now: the app is in French and in the light theme.
  const [language, setLanguage] = useState<'fr' | 'en'>('fr');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  // The (app) layout only renders for a signed-in user.
  const user = authUser ?? { firstName: '', lastName: '', email: null };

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
      <View style={styles.brand}>
        <BrandMark />
        <AppText variant="title" style={styles.flex}>
          {APP_NAME}
        </AppText>
        <IconButton icon={X} accessibilityLabel="Fermer le menu" onPress={() => navigation.closeDrawer()} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <DrawerProfile
          firstName={user.firstName}
          lastName={user.lastName}
          email={user.email ?? ''}
          avatarUrl={authUser?.avatarUrl}
          onPressProfile={() => go('/profile')}
        />

        <Section title="Mon compte">
          <DrawerLink label="Profil" icon={UserRound} active={pathname === '/profile'} onPress={() => go('/profile')} />
        </Section>

        <Section title="Paramètres">
          <DrawerLink
            label="Notifications"
            icon={Bell}
            active={pathname === '/settings/notification-preferences'}
            onPress={() => go('/settings/notification-preferences')}
          />
          <DrawerLink
            label="Réservations"
            icon={CalendarDays}
            active={pathname === '/settings/bookings'}
            onPress={() => go('/settings/bookings')}
          />
          <DrawerChoice
            label="Langue"
            icon={Globe}
            options={[
              { value: 'fr', label: 'Français' },
              { value: 'en', label: 'English' },
            ]}
            value={language}
            onChange={setLanguage}
            note={language === 'en' ? 'La version anglaise sera bientôt disponible.' : undefined}
          />
          <DrawerChoice
            label="Thème"
            icon={Moon}
            options={[
              { value: 'light', label: 'Clair' },
              { value: 'dark', label: 'Sombre' },
            ]}
            value={theme}
            onChange={setTheme}
            note={theme === 'dark' ? 'Le thème sombre sera bientôt disponible.' : undefined}
          />
          <DrawerAccordion label="Aide et confidentialité" icon={ShieldCheck}>
            <DrawerLink label="Centre d'aide" icon={LifeBuoy} onPress={() => go({ pathname: '/settings/legal', params: { page: 'help' } })} />
            <DrawerLink label="Conditions d'utilisation" icon={FileText} onPress={() => go({ pathname: '/settings/legal', params: { page: 'terms' } })} />
            <DrawerLink label="Confidentialité" icon={Lock} onPress={() => go({ pathname: '/settings/legal', params: { page: 'privacy' } })} />
          </DrawerAccordion>
        </Section>
      </ScrollView>

      <View style={styles.footer}>
        <DrawerLink label="Se déconnecter" icon={LogOut} danger onPress={confirmSignOut} />
        <AppVersion />
      </View>
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="caption" color="textMuted" style={styles.sectionTitle}>
        {title.toUpperCase()}
      </AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: AppColors.surface,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 4,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 12,
    gap: 22,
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
    gap: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: AppColors.divider,
  },
});
