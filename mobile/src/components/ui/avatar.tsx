import { Pressable, StyleSheet, View } from 'react-native';

import { AppColors } from '@/constants/colors';

import { AppText } from './app-text';

interface AvatarProps {
  firstName: string;
  lastName: string;
  onPress?: () => void;
  size?: number;
}

/** Initials until the API serves the avatar image. */
export function Avatar({ firstName, lastName, onPress, size = 40 }: AvatarProps) {
  const frame = [styles.avatar, { width: size, height: size, borderRadius: size / 2 }];
  const initials = (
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
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.surfaceSelected,
  },
});
