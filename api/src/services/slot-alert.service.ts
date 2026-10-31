import type { IServiceRepo, IShopRepo, ISlotAlertRepo, SlotAlertEntity } from '../repositories/interfaces.js';
import type { CreateSlotAlertInput, SlotAlertListQueryInput, UpdateSlotAlertInput } from '../contracts/v1/slot-alert/index.js';
import { AppError } from '../lib/errors.js';
import { requireService, requireShop } from './ownership.js';

export class SlotAlertError extends AppError {}

/**
 * « Prévenez-moi si un créneau se libère ». Matching alerts are notified by
 * BookingService when a booking is cancelled or rejected.
 */
export class SlotAlertService {
  constructor(private repo: ISlotAlertRepo, private shopRepo: IShopRepo, private serviceRepo: IServiceRepo) {}

  async list(userId: string, query: SlotAlertListQueryInput): Promise<SlotAlertEntity[]> {
    return this.repo.findByUserId(userId, query);
  }

  async create(userId: string, input: CreateSlotAlertInput): Promise<SlotAlertEntity> {
    let shopId = input.shopId ?? null;
    if (input.serviceId) {
      const service = await requireService(this.serviceRepo, input.serviceId);
      if (shopId && service.shopId !== shopId) throw new SlotAlertError('This service does not belong to this shop', 400);
      // A service alone implies its shop.
      shopId = service.shopId;
    }
    if (shopId) await requireShop(this.shopRepo, shopId);

    return this.repo.create({
      userId,
      shopId,
      serviceId: input.serviceId ?? null,
      dateFrom: input.dateFrom,
      dateTo: input.dateTo,
    });
  }

  async update(userId: string, id: string, input: UpdateSlotAlertInput): Promise<SlotAlertEntity> {
    const current = await this.requireOwn(userId, id);
    const dateFrom = input.dateFrom ?? current.dateFrom;
    const dateTo = input.dateTo ?? current.dateTo;
    if (dateTo < dateFrom) throw new SlotAlertError('dateTo must be on or after dateFrom', 400);

    const updated = await this.repo.update(id, { ...input, dateFrom, dateTo });
    if (!updated) throw new SlotAlertError('Alert not found', 404);
    return updated;
  }

  async delete(userId: string, id: string): Promise<void> {
    await this.requireOwn(userId, id);
    await this.repo.delete(id);
  }

  private async requireOwn(userId: string, id: string): Promise<SlotAlertEntity> {
    const alert = await this.repo.findById(id);
    if (!alert || alert.userId !== userId) throw new SlotAlertError('Alert not found', 404);
    return alert;
  }
}
