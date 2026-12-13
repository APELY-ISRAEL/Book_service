import { router, useNavigation } from 'expo-router';
import { DrawerActions } from 'expo-router/react-navigation';
import { Bell, ChevronLeft, Menu } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Avatar } from '@/components/ui/avatar';
import { IconButton } from '@/components/ui/icon-button';
import { Sizes } from '@/constants/layout';
import { useAuth } from '@/hooks/use-auth';
import { useNotifications } from '@/providers/notifications-provider';

interface AppHeaderProps {
  title: string;
  /** Sub-page: a back arrow replaces the menu button. */
  showBack?: boolean;
}

export function AppHeader({ title, showBack = false }: AppHeaderProps) {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { unreadCount } = useNotifications();

  // The drawer is a parent navigator: the action bubbles up to it.
  const openMenu = () => navigation.dispatch(DrawerActions.openDrawer());

  return (
    <View style={styles.header}>
      {showBack ? (
        <IconButton icon={ChevronLeft} accessibilityLabel="Retour" onPress={() => (router.canGoBack() ? router.back() : router.navigate('/settings'))} />
      ) : (
        <IconButton icon={Menu} accessibilityLabel="Ouvrir le menu" onPress={openMenu} />
      )}
      <AppText variant="display" accessibilityRole="header" numberOfLines={1} style={styles.title}>
        {title}
      </AppText>
      <IconButton
        icon={Bell}
        accessibilityLabel={unreadCount > 0 ? `Notifications, ${unreadCount} non lue${unreadCount > 1 ? 's' : ''}` : 'Notifications'}
        badgeCount={unreadCount}
        onPress={() => router.navigate('/settings/notifications')}
      />
      {user && <Avatar firstName={user.firstName} lastName={user.lastName} uri={user.avatarUrl} onPress={openMenu} />}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: Sizes.touch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    // The menu icon lines up with the content, not with its touch area.
    marginLeft: -10,
  },
  title: {
    flex: 1,
    fontSize: 24,
    lineHeight: 30,
  },
});
