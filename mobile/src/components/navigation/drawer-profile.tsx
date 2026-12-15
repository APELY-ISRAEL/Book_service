import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Avatar } from '@/components/ui/avatar';
import { AppColors } from '@/constants/colors';

interface DrawerProfileProps {
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl?: string | null;
  onPressProfile: () => void;
}

export function DrawerProfile({
  firstName,
  lastName,
  email,
  avatarUrl,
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
});
