import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Alert } from 'react-native';

import { useAuth } from '@/hooks/use-auth';
import { ApiError } from '@/lib/api/api-error';
import { uploadAvatar, userService } from '@/services/user.service';
import { getErrorMessage } from '@/utils/api-error-message';

const messageOf = (error: unknown) =>
  error instanceof ApiError || !(error instanceof Error) ? getErrorMessage(error) : error.message;

/** Choose, upload or remove the profile photo (profile and settings screens). */
export function useAvatarUpload() {
  const { user, updateUser } = useAuth();
  const [uploading, setUploading] = useState(false);

  const pick = async () => {
    if (!user) return;
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Accès refusé', 'Autorisez l’accès à vos photos dans les réglages du téléphone.');
      return;
    }
    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (picked.canceled || !picked.assets[0]) return;

    setUploading(true);
    try {
      const asset = picked.assets[0];
      const avatarUrl = await uploadAvatar(asset.uri, asset.mimeType);
      await updateUser({ ...user, avatarUrl });
    } catch (error) {
      Alert.alert('Photo non enregistrée', messageOf(error));
    } finally {
      setUploading(false);
    }
  };

  const remove = () => {
    if (!user?.avatarUrl) return;
    Alert.alert('Retirer la photo de profil ?', 'Vos initiales seront affichées à la place.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Retirer',
        style: 'destructive',
        onPress: async () => {
          setUploading(true);
          try {
            await userService.removeAvatar();
            await updateUser({ ...user, avatarUrl: null });
          } catch (error) {
            Alert.alert('Photo non retirée', messageOf(error));
          } finally {
            setUploading(false);
          }
        },
      },
    ]);
  };

  return { uploading, pick, remove };
}
