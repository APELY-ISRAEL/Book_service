import type { AvatarUploadUrlInput, SetAvatarInput } from '../contracts/v1/avatar/index.js';
import type { UpdateOf } from '../repositories/interfaces.js';
import { buildObjectKey, createUploadUrl, deleteObject, resolveObjectUrl, UPLOAD_URL_TTL_SECONDS } from '../storage/index.js';
import { AppError } from '../lib/errors.js';
import { assertImageUpload, assertUploadedImage } from './upload.helpers.js';

export class AvatarError extends AppError {}

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

/** Anything with an `avatarKey` column: users and admins. */
interface AvatarOwnerRepo {
  findById(id: string): Promise<{ avatarKey: string | null } | null>;
  update(id: string, data: UpdateOf<{ avatarKey: string | null }>): Promise<unknown>;
}

/**
 * Avatar upload in 3 steps: (1) createUploadUrl → (2) client PUTs the file to
 * storage → (3) setAvatar registers the objectKey.
 */
export class AvatarService {
  constructor(private repo: AvatarOwnerRepo, private kind: 'user' | 'admin') {}

  private prefix(principalId: string) {
    return `avatars/${this.kind}/${principalId}`;
  }

  async createUploadUrl(principalId: string, input: AvatarUploadUrlInput) {
    assertImageUpload(input.contentType, input.sizeBytes, MAX_AVATAR_BYTES);
    const objectKey = buildObjectKey(this.prefix(principalId), input.contentType);
    return {
      objectKey,
      uploadUrl: createUploadUrl(objectKey),
      expiresIn: UPLOAD_URL_TTL_SECONDS,
    };
  }

  async setAvatar(principalId: string, input: SetAvatarInput) {
    const principal = await this.repo.findById(principalId);
    if (!principal) throw new AvatarError('Account not found', 404);

    await assertUploadedImage(input.objectKey, this.prefix(principalId), MAX_AVATAR_BYTES);
    await this.repo.update(principalId, { avatarKey: input.objectKey });

    if (principal.avatarKey && principal.avatarKey !== input.objectKey) {
      await deleteObject(principal.avatarKey);
    }
    return { avatarUrl: resolveObjectUrl(input.objectKey) };
  }

  async removeAvatar(principalId: string): Promise<void> {
    const principal = await this.repo.findById(principalId);
    if (!principal) throw new AvatarError('Account not found', 404);
    if (!principal.avatarKey) return;

    await this.repo.update(principalId, { avatarKey: null });
    await deleteObject(principal.avatarKey);
  }

  async resolveUrl(avatarKey: string | null): Promise<string | null> {
    return resolveObjectUrl(avatarKey);
  }
}
