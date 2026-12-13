import { apiClient } from '@/lib/api/client';
import type { ChangePasswordPayload, MessageResponse, UpdateProfilePayload, UserProfile } from '@/types/auth';

/** Calls to the `/me` routes: the signed-in user's own account. */
export const userService = {
  getMe: () => apiClient.get<UserProfile>('/me', { auth: true }),

  updateMe: (payload: UpdateProfilePayload) => apiClient.patch<UserProfile>('/me', payload, { auth: true }),

  /** Revokes every session of the user, the current one included: sign in again afterwards. */
  changePassword: (payload: ChangePasswordPayload) =>
    apiClient.patch<MessageResponse>('/me/password', payload, { auth: true }),

  /** CLIENT accounts only. */
  deleteMe: () => apiClient.delete<MessageResponse>('/me', { auth: true }),

  requestAvatarUpload: (contentType: string, sizeBytes: number) =>
    apiClient.post<AvatarUploadUrl>('/me/avatar/upload-url', { contentType, sizeBytes }, { auth: true }),

  setAvatar: (objectKey: string) => apiClient.put<{ avatarUrl: string | null }>('/me/avatar', { objectKey }, { auth: true }),

  removeAvatar: () => apiClient.delete<void>('/me/avatar', { auth: true }),
};

interface AvatarUploadUrl {
  objectKey: string;
  uploadUrl: string;
  expiresIn: number;
}

/** Image types the API accepts, and its size limit (api/src/services/avatar.service.ts). */
const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

/**
 * Uploads a local picture as the profile photo: signed URL, direct PUT to the
 * storage, then `PUT /me/avatar`. Resolves to the new signed `avatarUrl`.
 */
export async function uploadAvatar(localUri: string, mimeType?: string | null): Promise<string | null> {
  const file = await (await fetch(localUri)).blob();
  const contentType = mimeType ?? file.type ?? 'image/jpeg';
  if (!AVATAR_TYPES.includes(contentType)) throw new Error('Format non pris en charge : choisissez une photo JPEG, PNG ou WebP.');
  if (file.size > MAX_AVATAR_BYTES) throw new Error('Photo trop lourde : 5 Mo maximum.');

  const { objectKey, uploadUrl } = await userService.requestAvatarUpload(contentType, file.size);
  const upload = await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': contentType }, body: file });
  if (!upload.ok) throw new Error('Envoi de la photo impossible. Réessayez.');

  const { avatarUrl } = await userService.setAvatar(objectKey);
  return avatarUrl;
}
