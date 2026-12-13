import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppColors } from '@/constants/colors';

import { AppText } from './app-text';

interface AvatarProps {
  firstName: string;
  lastName: string;
  /** Signed URL of the profile picture (`avatarUrl`); initials without it. */
  uri?: string | null;
  onPress?: () => void;
  size?: number;
}

export function Avatar({ firstName, lastName, uri, onPress, size = 40 }: AvatarProps) {
  const frame = [styles.avatar, { width: size, height: size, borderRadius: size / 2 }];
  const initials = uri ? (
    <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
  ) : (
    <AppText variant={size > 48 ? 'title' : 'label'} color="primary">
      {firstName[0]}
      {lastName[0]}
    </AppText>
  );

  // Without an action it is a plain view: a button inside another button is invalid on the web.
  if (!onPress) {
    return (
      <View style={frame} accessibilityLabel={`${firstName} ${lastName}`}>
        {initials}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${firstName} ${lastName}`}
      onPress={onPress}
      hitSlop={4}
      style={frame}>
      {initials}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  avatar: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.surfaceSelected,
  },
});
