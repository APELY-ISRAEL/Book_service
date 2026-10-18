import type { IBookingRepo, IShopRepo, IUserRepo } from '../repositories/interfaces.js';
import { localDateOf, localToUtc } from '../lib/time.js';

/** Admin dashboard figures. */
export class PlatformStatsService {
  constructor(
    private userRepo: IUserRepo,
    private shopRepo: IShopRepo,
    private bookingRepo: IBookingRepo,
  ) {}

  async getStats() {
    const today = localDateOf(new Date());
    const [totalUsers, totalShops, totalBookings, bookingsByStatus, recentSignups, bookingsToday] = await Promise.all([
      this.userRepo.countAll(),
      this.shopRepo.countAll(),
      this.bookingRepo.countAll(),
      this.bookingRepo.countByStatus(),
      this.userRepo.countRecent(7),
      this.bookingRepo.countStartingBetween(localToUtc(today, 0), localToUtc(today, 24 * 60)),
    ]);
    return { totalUsers, totalShops, totalBookings, bookingsByStatus, recentSignups, bookingsToday };
  }
}
