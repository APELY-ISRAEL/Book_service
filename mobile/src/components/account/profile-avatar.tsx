import { Camera } from 'lucide-react-native';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Avatar } from '@/components/ui/avatar';
import { AppColors } from '@/constants/colors';

interface ProfileAvatarProps {
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl?: string | null;
  /** Upload in progress: the camera button shows a spinner. */
  uploading?: boolean;
  onChangePhoto: () => void;
}

export function ProfileAvatar({ firstName, lastName, email, avatarUrl, uploading = false, onChangePhoto }: ProfileAvatarProps) {
  return (
    <View style={styles.container}>
      <View>
        <Avatar firstName={firstName || ' '} lastName={lastName || ' '} uri={avatarUrl} size={88} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Changer la photo de profil"
          onPress={onChangePhoto}
          disabled={uploading}
          style={styles.camera}>
          {uploading ? (
            <ActivityIndicator size="small" color={AppColors.textOnPrimary} />
          ) : (
            <Camera size={16} color={AppColors.textOnPrimary} />
          )}
        </Pressable>
      </View>
      <AppText variant="title">
        {firstName} {lastName}
      </AppText>
      <AppText variant="small" color="textMuted">
        {email}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 4,
  },
  camera: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: AppColors.background,
    backgroundColor: AppColors.primary,
  },
});
