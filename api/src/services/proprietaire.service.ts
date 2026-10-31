import type {
  AgendaBookingRow,
  IAvailabilityRepo,
  IAvisRepo,
  IBookingRepo,
  IPaymentRepo,
  IServiceRepo,
  IShopClientNoteRepo,
  IShopClosureRepo,
  IShopRepo,
  IShopSettingsRepo,
  ISubscriptionRepo,
  PaginatedResult,
  ShopClientRow,
  ShopEntity,
} from '../repositories/interfaces.js';
import type { AgendaQueryInput, OwnerDashboardQueryInput, ShopClientListQueryInput } from '../contracts/v1/proprietaire/index.js';
import { AppError } from '../lib/errors.js';
import { dayOfWeekOf, localDateOf, localToUtc, toMinutes } from '../lib/time.js';
import { resolveObjectUrl } from '../storage/index.js';
import { requireOwnedShop } from './ownership.js';

export class ProprietaireError extends AppError {}

const UPCOMING_LIMIT = 5;
/** Client detail: bookings over this many days back and ahead. */
const CLIENT_HISTORY_DAYS = 365 * 2;

type AgendaBookingView = Omit<AgendaBookingRow, 'customer'> & {
  customer: Omit<AgendaBookingRow['customer'], 'avatarKey'> & { avatarUrl: string | null };
};

type ShopClientView = Omit<ShopClientRow, 'avatarKey'> & { avatarUrl: string | null; note: string | null };

const toAgendaView = ({ customer, ...booking }: AgendaBookingRow): AgendaBookingView => {
  const { avatarKey, ...identity } = customer;
  return { ...booking, customer: { ...identity, avatarUrl: resolveObjectUrl(avatarKey) } };
};

const toClientView = ({ avatarKey, ...client }: ShopClientRow, note: string | null): ShopClientView => ({
  ...client,
  avatarUrl: resolveObjectUrl(avatarKey),
  note,
});

/** "YYYY-MM-DD" of the first day of the next month. */
function nextMonth(date: string): string {
  const [year = 0, month = 1] = date.split('-').map(Number);
  return month === 12 ? `${year + 1}-01-01` : `${year}-${String(month + 1).padStart(2, '0')}-01`;
}

/** Owner web app: dashboard, setup checklist, agenda and clients. */
export class ProprietaireService {
  constructor(
    private shopRepo: IShopRepo,
    private bookingRepo: IBookingRepo,
    private paymentRepo: IPaymentRepo,
    private avisRepo: IAvisRepo,
    private closureRepo: IShopClosureRepo,
    private noteRepo: IShopClientNoteRepo,
    private availabilityRepo: IAvailabilityRepo,
    private serviceRepo: IServiceRepo,
    private subscriptionRepo: ISubscriptionRepo,
    private settingsRepo: IShopSettingsRepo,
  ) {}

  // ── Dashboard ──

  async dashboard(ownerId: string, query: OwnerDashboardQueryInput) {
    const shops = query.shopId
      ? [await requireOwnedShop(this.shopRepo, query.shopId, ownerId)]
      : await this.shopRepo.findByOwnerId(ownerId);
    const shopIds = shops.map((shop) => shop.id);

    const today = localDateOf(new Date());
    const dayStart = localToUtc(today, 0);
    const dayEnd = localToUtc(today, 24 * 60);
    const monthStart = localToUtc(`${today.slice(0, 7)}-01`, 0);
    const monthEnd = localToUtc(nextMonth(today), 0);

    const [todayStats, monthStats, revenueToday, revenueMonth, newClients, rating, upcoming, openMinutes] = await Promise.all([
      this.bookingRepo.statsForShops(shopIds, dayStart, dayEnd),
      this.bookingRepo.statsForShops(shopIds, monthStart, monthEnd),
      this.paymentRepo.totalForShops(shopIds, dayStart, dayEnd),
      this.paymentRepo.totalForShops(shopIds, monthStart, monthEnd),
      this.bookingRepo.countNewClients(shopIds, monthStart, monthEnd),
      this.avisRepo.ratingSummary({ shopIds }),
      this.bookingRepo.findUpcoming(shopIds, UPCOMING_LIMIT),
      this.openMinutesOn(shops, today),
    ]);

    return {
      currency: await this.currencyOf(shops),
      today: {
        bookings: todayStats.total,
        pending: todayStats.pending,
        revenue: revenueToday,
        occupancyRate: openMinutes > 0 ? Math.min(1, todayStats.bookedMinutes / openMinutes) : 0,
      },
      month: {
        bookings: monthStats.total,
        revenue: revenueMonth,
        newClients,
        cancellations: monthStats.cancelled,
      },
      averageRating: rating.averageRating,
      totalReviews: rating.totalReviews,
      upcoming: upcoming.map(toAgendaView),
    };
  }

  async setupStatus(ownerId: string) {
    const shops = await this.shopRepo.findByOwnerId(ownerId);
    const [hours, services, subscription] = await Promise.all([
      Promise.all(shops.map((shop) => this.availabilityRepo.findByShopId(shop.id, { isActive: true }))),
      Promise.all(shops.map((shop) => this.serviceRepo.findByShopId(shop.id, true))),
      this.subscriptionRepo.findByOwnerId(ownerId),
    ]);

    const status = {
      hasShop: shops.length > 0,
      hasOpeningHours: hours.some((rows) => rows.length > 0),
      hasServices: services.some((rows) => rows.length > 0),
      hasSubscription: subscription !== null && subscription.status !== 'canceled',
    };
    return { ...status, isComplete: Object.values(status).every(Boolean) };
  }

  // ── Agenda ──

  async agenda(ownerId: string, shopId: string, query: AgendaQueryInput) {
    await requireOwnedShop(this.shopRepo, shopId, ownerId);
    const from = new Date(query.from);
    const to = new Date(query.to);

    const [bookings, closures] = await Promise.all([
      this.bookingRepo.findAgenda(shopId, from, to, { staffId: query.staffId, status: query.status }),
      this.closureRepo.findByShopId(shopId, { from: localDateOf(from), to: localDateOf(to) }),
    ]);
    return {
      from: from.toISOString(),
      to: to.toISOString(),
      bookings: bookings.map(toAgendaView),
      closures,
    };
  }

  // ── Clients ──

  async listClients(ownerId: string, shopId: string, query: ShopClientListQueryInput): Promise<PaginatedResult<ShopClientView>> {
    await requireOwnedShop(this.shopRepo, shopId, ownerId);
    const result = await this.bookingRepo.findShopClients(shopId, query);
    const notes = await this.noteRepo.findForUsers(shopId, result.data.map((client) => client.userId));
    return { ...result, data: result.data.map((client) => toClientView(client, notes.get(client.userId) ?? null)) };
  }

  async getClient(ownerId: string, shopId: string, userId: string) {
    await requireOwnedShop(this.shopRepo, shopId, ownerId);
    const client = await this.bookingRepo.findShopClient(shopId, userId);
    if (!client) throw new ProprietaireError('Client not found in this shop', 404);

    const span = CLIENT_HISTORY_DAYS * 24 * 60 * 60 * 1000;
    const [note, bookings] = await Promise.all([
      this.noteRepo.find(shopId, userId),
      this.bookingRepo.findAgenda(shopId, new Date(Date.now() - span), new Date(Date.now() + span), { customerId: userId }),
    ]);
    return {
      ...toClientView(client, note?.note ?? null),
      // Most recent first on the client card.
      bookings: bookings.map(toAgendaView).reverse(),
    };
  }

  // ── Internals ──

  /** Minutes the shops are open on `date` (shop-wide hours, closures excluded). */
  private async openMinutesOn(shops: ShopEntity[], date: string): Promise<number> {
    const perShop = await Promise.all(shops.map(async (shop) => {
      if (await this.closureRepo.findCovering(shop.id, date)) return 0;
      const windows = await this.availabilityRepo.findForDate(shop.id, date, dayOfWeekOf(date));
      return windows.reduce((sum, window) => sum + toMinutes(window.endTime) - toMinutes(window.startTime), 0);
    }));
    return perShop.reduce((sum, minutes) => sum + minutes, 0);
  }

  /** Currency of the first shop's settings (all shops of an owner are expected to share it). */
  private async currencyOf(shops: ShopEntity[]): Promise<string> {
    const first = shops[0];
    return first ? (await this.settingsRepo.findOrCreate(first.id)).currency : 'EUR';
  }
}
