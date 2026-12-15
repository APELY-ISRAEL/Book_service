import { Image } from 'expo-image';
import { Camera, MapPin, Trash2, X } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { AppText } from '@/components/ui/app-text';
import { Avatar } from '@/components/ui/avatar';
import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';

interface ProfileHeaderProps {
  firstName: string;
  lastName: string;
  email: string;
  city?: string | null;
  avatarUrl?: string | null;
  uploading?: boolean;
  onChangePhoto: () => void;
  onRemovePhoto: () => void;
}

/** Top of the profile: a blue band, the photo centred on its lower edge (tap to see it), then the identity and the photo actions. */
export function ProfileHeader({ firstName, lastName, email, city, avatarUrl, uploading = false, onChangePhoto, onRemovePhoto }: ProfileHeaderProps) {
  const [viewing, setViewing] = useState(false);

  return (
    <View style={styles.root}>
      {/* The blue fills the space above the line; the photo sits on the line. */}
      <View style={styles.band}>
        <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="profile-bg" x1="0" y1="1" x2="0" y2="0">
              <Stop offset="0" stopColor={AppColors.primary} />
              <Stop offset="1" stopColor={AppColors.primaryDark} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#profile-bg)" />
        </Svg>
      </View>

      <View style={styles.photo}>
        <Avatar
          firstName={firstName || ' '}
          lastName={lastName || ' '}
          uri={avatarUrl}
          size={PHOTO}
          onPress={avatarUrl ? () => setViewing(true) : onChangePhoto}
        />
        {uploading && (
          <View style={styles.uploading}>
            <ActivityIndicator color={AppColors.textOnPrimary} />
          </View>
        )}
      </View>

      <View style={styles.info}>
        <AppText variant="title" numberOfLines={1}>
          {firstName} {lastName}
        </AppText>
        <AppText variant="small" color="textMuted" numberOfLines={1}>
          {email}
        </AppText>
        {city ? (
          <View style={styles.city}>
            <MapPin size={14} color={AppColors.textMuted} />
            <AppText variant="small" color="textMuted" numberOfLines={1}>
              {city}
            </AppText>
          </View>
        ) : null}
      </View>

      <View style={styles.actions}>
        <PhotoAction icon={Camera} label={avatarUrl ? 'Changer la photo' : 'Ajouter une photo'} onPress={onChangePhoto} disabled={uploading} />
        {avatarUrl && <PhotoAction icon={Trash2} label="Retirer" danger onPress={onRemovePhoto} disabled={uploading} />}
      </View>

      <Modal visible={viewing && !!avatarUrl} transparent animationType="fade" onRequestClose={() => setViewing(false)}>
        <Pressable style={styles.viewer} onPress={() => setViewing(false)} accessibilityLabel="Fermer la photo">
          {avatarUrl && <Image source={{ uri: avatarUrl }} style={styles.fullPhoto} contentFit="cover" />}
          <View style={styles.close}>
            <X size={22} color={AppColors.textOnPrimary} />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

function PhotoAction({
  icon: Icon,
  label,
  onPress,
  disabled,
  danger,
}: {
  icon: typeof Camera;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.action, danger && styles.actionDanger, (pressed || disabled) && styles.pressed]}>
      <Icon size={16} color={danger ? AppColors.error : AppColors.primary} />
      <AppText variant="label" color={danger ? 'error' : 'primary'}>
        {label}
      </AppText>
    </Pressable>
  );
}

const PHOTO = 96;
const BAND = 110;

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
  },
  band: {
    alignSelf: 'stretch',
    height: BAND,
    borderRadius: Radius.xl,
    overflow: 'hidden',
  },
  photo: {
    marginTop: -(PHOTO / 2 + 4),
    padding: 4,
    borderRadius: PHOTO / 2 + 4,
    backgroundColor: AppColors.background,
  },
  uploading: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: PHOTO,
    height: PHOTO,
    borderRadius: PHOTO / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.backdrop,
  },
  info: {
    alignItems: 'center',
    gap: 2,
    marginTop: 8,
  },
  city: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    backgroundColor: AppColors.surfaceSelected,
  },
  actionDanger: {
    backgroundColor: AppColors.errorSoft,
  },
  pressed: {
    opacity: 0.6,
  },
  viewer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.backdrop,
  },
  fullPhoto: {
    width: 300,
    height: 300,
    borderRadius: 150,
  },
  close: {
    position: 'absolute',
    top: 56,
    right: 24,
  },
});
