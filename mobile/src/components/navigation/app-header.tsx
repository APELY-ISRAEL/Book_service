import { router, useNavigation } from 'expo-router';
import { DrawerActions } from 'expo-router/react-navigation';
import { Bell, Menu } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Avatar } from '@/components/ui/avatar';
import { IconButton } from '@/components/ui/icon-button';
import { Sizes } from '@/constants/layout';
// API — import { useAuth } from '@/hooks/use-auth';
import { CURRENT_USER } from '@/mocks/user';
import { NOTIFICATIONS } from '@/mocks/notifications';

export function AppHeader({ title }: { title: string }) {
  const navigation = useNavigation();
  // API — const { user } = useAuth();
  const user = CURRENT_USER;
  const hasUnread = NOTIFICATIONS.some((n) => !n.isRead);

  // The drawer is a parent navigator: the action bubbles up to it.
  const openMenu = () => navigation.dispatch(DrawerActions.openDrawer());

  return (
    <View style={styles.header}>
      <IconButton icon={Menu} accessibilityLabel="Ouvrir le menu" onPress={openMenu} />
      <AppText variant="display" accessibilityRole="header" numberOfLines={1} style={styles.title}>
        {title}
      </AppText>
      <IconButton
        icon={Bell}
        accessibilityLabel={hasUnread ? 'Rappels, nouvelles notifications' : 'Rappels'}
        badge={hasUnread}
        onPress={() => router.navigate('/client/reminders')}
      />
      <Avatar firstName={user.firstName} lastName={user.lastName} onPress={openMenu} />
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
