import type { IRoleRepo, RoleName, UserProfile } from '../repositories/interfaces.js';
import { resolveObjectUrl } from '../storage/index.js';
import { AppError } from '../lib/errors.js';

/** User as sent over the wire (UserProfileResponse): entity + role name + signed avatar URL. */
export type UserProfileView = UserProfile & {
  role: RoleName;
  avatarUrl: string | null;
};

/** Maps a user entity to its profile view. Role names are cached (the table never changes at runtime). */
export class UserProfileMapper {
  private roleNames = new Map<string, RoleName>();

  constructor(private roleRepo: IRoleRepo) {}

  async roleNameOf(roleId: string): Promise<RoleName> {
    const cached = this.roleNames.get(roleId);
    if (cached) return cached;

    const role = await this.roleRepo.findById(roleId);
    if (!role) throw new AppError('User role not found', 500);
    this.roleNames.set(roleId, role.name);
    return role.name;
  }

  async toView(user: UserProfile): Promise<UserProfileView> {
    return {
      ...user,
      role: await this.roleNameOf(user.roleId),
      avatarUrl: resolveObjectUrl(user.avatarKey),
    };
  }
}
