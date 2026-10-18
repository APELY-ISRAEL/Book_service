import bcrypt from "bcrypt";
import type { IUserRepo, IUserRefreshSessionRepo, UserProfile } from "../repositories/interfaces.js";
import type { UpdateUserInput, UpdatePasswordInput } from "../contracts/v1/user/index.js";
import { AppError, isForeignKeyViolation } from "../lib/errors.js";
import { deleteObject } from "../storage/index.js";

export class UserError extends AppError {}

export class UserService {
  constructor(
    private repo: IUserRepo,
    private refreshSessionRepo: IUserRefreshSessionRepo,
  ) {}

  async getMe(userId: string): Promise<UserProfile> {
    const user = await this.repo.findById(userId);
    if (!user) throw new UserError("User not found", 404);
    return user;
  }

  async update(userId: string, data: UpdateUserInput): Promise<UserProfile> {
    const user = await this.repo.findById(userId);
    if (!user) throw new UserError("User not found", 404);

    // Check email uniqueness if changing
    // if (data.email && data.email !== user.email) {
    //   const existing = await this.repo.findByEmail(data.email);
    //   if (existing) throw new UserError("Email already in use", 409);
    // }

    // Check phone uniqueness if changing
    if (data.phone && data.phone !== user.phone) {
      const existing = await this.repo.findByPhone(data.phone);
      if (existing) throw new UserError("Phone number already in use", 409);
    }

    const updated = await this.repo.update(userId, data);
    if (!updated) throw new UserError("Update failed", 500);
    return updated;
  }

  async delete(userId: string): Promise<void> {
    const user = await this.repo.findById(userId);
    if (!user) throw new UserError("User not found", 404);

    try {
      await this.repo.delete(userId);
    } catch (err) {
      // shops.owner_id / bookings.customer_id are ON DELETE RESTRICT.
      if (isForeignKeyViolation(err)) {
        throw new UserError("Account still has shops or bookings — delete or transfer them first", 409);
      }
      throw err;
    }
    if (user.avatarKey) await deleteObject(user.avatarKey);
  }

  async updatePassword(userId: string, data: UpdatePasswordInput): Promise<void> {
    const user = await this.repo.findById(userId);
    if (!user) throw new UserError("User not found", 404);

    const valid = await bcrypt.compare(data.currentPassword, user.passwordHash);
    if (!valid) throw new UserError("Incorrect current password", 401);

    const newHash = await bcrypt.hash(data.newPassword, 10);
    await this.repo.updatePassword(userId, newHash);
    await this.refreshSessionRepo.revokeAllForUser(userId);
  }
}