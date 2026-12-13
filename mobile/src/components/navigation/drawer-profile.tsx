import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Avatar } from '@/components/ui/avatar';
import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';

interface DrawerProfileProps {
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl?: string | null;
  upcomingCount: number;
  unreadCount: number;
  onPressProfile: () => void;
}

export function DrawerProfile({
  firstName,
  lastName,
  email,
  avatarUrl,
  upcomingCount,
  unreadCount,
  onPressProfile,
}: DrawerProfileProps) {
  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Modifier votre profil"
        onPress={onPressProfile}
        style={styles.identity}>
        <Avatar firstName={firstName} lastName={lastName} uri={avatarUrl} size={56} />
        <View style={styles.flex}>
          <AppText variant="title" numberOfLines={1}>
            {firstName} {lastName}
          </AppText>
          <AppText variant="small" color="textMuted" numberOfLines={1}>
            {email}
          </AppText>
        </View>
        <ChevronRight size={20} color={AppColors.textMuted} />
      </Pressable>

      <View style={styles.stats}>
        <Stat value={upcomingCount} label="RDV à venir" />
        <Stat value={unreadCount} label="Notifications non lues" />
      </View>
    </View>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.stat}>
      <AppText variant="display" color="primary">
        {value}
      </AppText>
      <AppText variant="caption" color="textMuted">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  flex: {
    flex: 1,
  },
  stats: {
    flexDirection: 'row',
    gap: 10,
  },
  stat: {
    flex: 1,
    padding: 12,
    borderRadius: Radius.md,
    backgroundColor: AppColors.surfaceSelected,
  },
});
