import { Image } from 'expo-image';
import { ImageOff } from 'lucide-react-native';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppColors } from '@/constants/colors';

interface CoverImageProps {
  uri?: string | null;
  style?: StyleProp<ViewStyle>;
}

/** Photo with a neutral placeholder while there is none. */
export function CoverImage({ uri, style }: CoverImageProps) {
  return (
    <View style={[styles.frame, style]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {uri ? (
        <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
      ) : (
        <ImageOff size={24} color={AppColors.primary} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.surfaceSelected,
  },
});
