import type {
  IBookingRepo,
  IPaymentRepo,
  IServiceRepo,
  IShopRepo,
  IShopSettingsRepo,
  IStaffMemberRepo,
  IUserRepo,
  PaginatedResult,
  PaymentEntity,
} from '../repositories/interfaces.js';
import type { CreatePaymentInput, PaymentListQueryInput, PaymentSummaryQueryInput, UpdatePaymentInput } from '../contracts/v1/payment/index.js';
import { AppError } from '../lib/errors.js';
import { requireOwnedShop } from './ownership.js';

export class PaymentError extends AppError {}

/**
 * Shop takings (« Caisse »): a paid booking, or a walk-in client. With a
 * booking, the client, service, professional and amount default to the booking's.
 */
export class PaymentService {
  constructor(
    private repo: IPaymentRepo,
    private shopRepo: IShopRepo,
    private bookingRepo: IBookingRepo,
    private settingsRepo: IShopSettingsRepo,
    private userRepo: IUserRepo,
    private serviceRepo: IServiceRepo,
    private staffRepo: IStaffMemberRepo,
  ) {}

  async list(ownerId: string, shopId: string, query: PaymentListQueryInput): Promise<PaginatedResult<PaymentEntity>> {
    await requireOwnedShop(this.shopRepo, shopId, ownerId);
    return this.repo.findByShopId(shopId, query);
  }

  async summary(ownerId: string, shopId: string, query: PaymentSummaryQueryInput) {
    await requireOwnedShop(this.shopRepo, shopId, ownerId);
    const from = new Date(query.from);
    const to = new Date(query.to);
    if (to <= from) throw new PaymentError('to must be after from', 400);

    const [summary, settings] = await Promise.all([
      this.repo.summary(shopId, from, to),
      this.settingsRepo.findOrCreate(shopId),
    ]);
    return {
      from: from.toISOString(),
      to: to.toISOString(),
      currency: settings.currency,
      ...summary,
      averageTicket: summary.count > 0 ? Math.round((summary.total / summary.count) * 100) / 100 : 0,
    };
  }

  async create(ownerId: string, shopId: string, input: CreatePaymentInput): Promise<PaymentEntity> {
    await requireOwnedShop(this.shopRepo, shopId, ownerId);
    await this.assertAcceptedMethod(shopId, input.method);

    const fromBooking = input.bookingId ? await this.bookingDefaults(shopId, input.bookingId) : null;
    const staffId = input.staffId ?? fromBooking?.staffId ?? null;
    const serviceId = input.serviceId ?? fromBooking?.serviceId ?? null;
    await this.assertInShop(shopId, { staffId, serviceId });

    const clientName = input.clientName ?? fromBooking?.clientName;
    const amount = input.amount ?? fromBooking?.amount;
    // The contract already requires both for walk-ins.
    if (!clientName || amount === undefined) throw new PaymentError('clientName and amount are required', 400);

    return this.repo.create({
      shopId,
      bookingId: input.bookingId ?? null,
      staffId,
      serviceId,
      clientName,
      amount,
      method: input.method,
      source: input.bookingId ? 'reservation' : 'walk-in',
      ...(input.paidAt ? { paidAt: new Date(input.paidAt) } : {}),
    });
  }

  async get(ownerId: string, id: string): Promise<PaymentEntity> {
    return this.requireOwned(ownerId, id);
  }

  async update(ownerId: string, id: string, input: UpdatePaymentInput): Promise<PaymentEntity> {
    const payment = await this.requireOwned(ownerId, id);
    if (input.method) await this.assertAcceptedMethod(payment.shopId, input.method);
    await this.assertInShop(payment.shopId, { staffId: input.staffId ?? null, serviceId: input.serviceId ?? null });

    const { paidAt, ...rest } = input;
    const updated = await this.repo.update(id, { ...rest, ...(paidAt ? { paidAt: new Date(paidAt) } : {}) });
    if (!updated) throw new PaymentError('Payment not found', 404);
    return updated;
  }

  async delete(ownerId: string, id: string): Promise<void> {
    await this.requireOwned(ownerId, id);
    await this.repo.delete(id);
  }

  // ── Internals ──

  private async requireOwned(ownerId: string, id: string): Promise<PaymentEntity> {
    const payment = await this.repo.findById(id);
    if (!payment) throw new PaymentError('Payment not found', 404);
    await requireOwnedShop(this.shopRepo, payment.shopId, ownerId);
    return payment;
  }

  private async bookingDefaults(shopId: string, bookingId: string) {
    const booking = await this.bookingRepo.findById(bookingId);
    if (!booking || (await this.bookingRepo.findShopId(bookingId)) !== shopId) {
      throw new PaymentError('Booking not found in this shop', 404);
    }
    if (booking.status === 'CANCELLED' || booking.status === 'REJECTED') {
      throw new PaymentError('A cancelled or rejected booking cannot be paid', 409);
    }
    if (await this.repo.findByBookingId(bookingId)) throw new PaymentError('This booking is already paid', 409);

    const customer = await this.userRepo.findById(booking.customerId);
    return {
      staffId: booking.staffId,
      serviceId: booking.serviceId,
      amount: booking.priceAtBooking,
      clientName: customer ? `${customer.firstName} ${customer.lastName}` : undefined,
    };
  }

  private async assertAcceptedMethod(shopId: string, method: PaymentEntity['method']): Promise<void> {
    const settings = await this.settingsRepo.findOrCreate(shopId);
    if (!settings.paymentMethods.includes(method)) {
      throw new PaymentError(`The shop does not accept ${method} payments (see its settings)`, 400);
    }
  }

  private async assertInShop(shopId: string, ids: { staffId: string | null; serviceId: string | null }): Promise<void> {
    if (ids.staffId) {
      const member = await this.staffRepo.findById(ids.staffId);
      if (!member || member.shopId !== shopId) throw new PaymentError('Staff member not found in this shop', 400);
    }
    if (ids.serviceId) {
      const service = await this.serviceRepo.findById(ids.serviceId);
      if (!service || service.shopId !== shopId) throw new PaymentError('Service not found in this shop', 400);
    }
  }
}
