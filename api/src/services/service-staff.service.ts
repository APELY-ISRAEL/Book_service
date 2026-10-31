import type { IServiceRepo, IServiceStaffRepo, IShopRepo, IStaffMemberRepo } from '../repositories/interfaces.js';
import type { SetServiceStaffInput, SetStaffServicesInput } from '../contracts/v1/service-staff/index.js';
import { AppError } from '../lib/errors.js';
import { requireOwnedService, requireOwnedStaff, requireService, requireStaff } from './ownership.js';

export class ServiceStaffError extends AppError {}

/** Which professional performs which service. Every link stays inside one shop. */
export class ServiceStaffService {
  constructor(
    private repo: IServiceStaffRepo,
    private serviceRepo: IServiceRepo,
    private staffRepo: IStaffMemberRepo,
    private shopRepo: IShopRepo,
  ) {}

  async staffOfService(serviceId: string): Promise<{ serviceId: string; staffIds: string[] }> {
    await requireService(this.serviceRepo, serviceId);
    return { serviceId, staffIds: await this.repo.findStaffIds(serviceId) };
  }

  async servicesOfStaff(staffId: string): Promise<{ staffId: string; serviceIds: string[] }> {
    await requireStaff(this.staffRepo, staffId);
    return { staffId, serviceIds: await this.repo.findServiceIds(staffId) };
  }

  async setStaffOfService(ownerId: string, serviceId: string, input: SetServiceStaffInput) {
    const { service } = await requireOwnedService(this.serviceRepo, this.shopRepo, serviceId, ownerId);
    const team = new Set((await this.staffRepo.findByShopId(service.shopId)).map((member) => member.id));
    if (input.staffIds.some((staffId) => !team.has(staffId))) {
      throw new ServiceStaffError('Every professional must belong to this shop', 400);
    }

    await this.repo.replaceForService(serviceId, input.staffIds);
    return this.staffOfService(serviceId);
  }

  async setServicesOfStaff(ownerId: string, staffId: string, input: SetStaffServicesInput) {
    const { member } = await requireOwnedStaff(this.staffRepo, this.shopRepo, staffId, ownerId);
    const services = new Set((await this.serviceRepo.findByShopId(member.shopId)).map((service) => service.id));
    if (input.serviceIds.some((serviceId) => !services.has(serviceId))) {
      throw new ServiceStaffError('Every service must belong to this shop', 400);
    }

    await this.repo.replaceForStaff(staffId, input.serviceIds);
    return this.servicesOfStaff(staffId);
  }
}
