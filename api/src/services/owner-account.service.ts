import bcrypt from 'bcrypt';
import type { IBookingRepo, IShopRepo, IUserRefreshSessionRepo, IUserRepo } from '../repositories/interfaces.js';
import type { DeactivateAccountInput } from '../contracts/v1/owner-profile/index.js';
import { AppError } from '../lib/errors.js';

export class OwnerAccountError extends AppError {}

/** An owner's account is never deleted: bookings and takings must stay traceable. */
export class OwnerAccountService {
  constructor(
    private userRepo: IUserRepo,
    private shopRepo: IShopRepo,
    private bookingRepo: IBookingRepo,
    private refreshSessionRepo: IUserRefreshSessionRepo,
  ) {}

  async deactivate(userId: string, input: DeactivateAccountInput): Promise<void> {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new OwnerAccountError('Account not found', 404);
    if (!(await bcrypt.compare(input.password, user.passwordHash))) throw new OwnerAccountError('Incorrect password', 401);

    // Clients must not lose a booked slot without being told.
    const shops = await this.shopRepo.findByOwnerId(userId);
    const upcoming = await this.bookingRepo.findUpcoming(shops.map((shop) => shop.id), 1);
    if (upcoming.length > 0) throw new OwnerAccountError('You still have upcoming bookings', 409);

    await Promise.all(shops.map((shop) => this.shopRepo.update(shop.id, { status: 'suspended' })));
    await this.userRepo.update(userId, { isActive: false, deactivatedAt: new Date() });
    await this.refreshSessionRepo.revokeAllForUser(userId);
  }
}
