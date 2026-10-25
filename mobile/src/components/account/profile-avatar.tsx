import { Camera } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Avatar } from '@/components/ui/avatar';
import { AppColors } from '@/constants/colors';

interface ProfileAvatarProps {
  firstName: string;
  lastName: string;
  email: string;
  onChangePhoto: () => void;
}

export function ProfileAvatar({ firstName, lastName, email, onChangePhoto }: ProfileAvatarProps) {
  return (
    <View style={styles.container}>
      <View>
        <Avatar firstName={firstName || ' '} lastName={lastName || ' '} size={88} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Changer la photo de profil"
          onPress={onChangePhoto}
          style={styles.camera}>
          <Camera size={16} color={AppColors.textOnPrimary} />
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
