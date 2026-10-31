import type { IServiceRepo, IServiceStaffRepo, IShopRepo, IStaffMemberRepo, StaffMemberEntity } from '../repositories/interfaces.js';
import type { CreateStaffMemberInput, StaffMemberListQueryInput, UpdateStaffMemberInput } from '../contracts/v1/staff-member/index.js';
import { AppError } from '../lib/errors.js';
import { requireOwnedShop, requireOwnedStaff, requireShop, requireStaff } from './ownership.js';

export class StaffMemberError extends AppError {}

export type StaffMemberView = StaffMemberEntity & { serviceIds?: string[] };

/** Agenda colors given to new professionals, in turn. */
export const STAFF_COLORS = ['#0B8A78', '#3B6FD8', '#C2410C', '#9333EA', '#DB2777', '#CA8A04', '#0891B2', '#4D7C0F'];

export const nextStaffColor = (teamSize: number): string => STAFF_COLORS[teamSize % STAFF_COLORS.length] ?? '#0B8A78';

/** Public views never expose the professional's email. */
const toPublic = (member: StaffMemberView): StaffMemberView => ({ ...member, email: null });

/** The team of a shop. The `owner` row is the PROPRIETAIRE and can't be edited away. */
export class StaffMemberService {
  constructor(
    private repo: IStaffMemberRepo,
    private shopRepo: IShopRepo,
    private serviceStaffRepo: IServiceStaffRepo,
    private serviceRepo: IServiceRepo,
  ) {}

  async list(shopId: string, query: StaffMemberListQueryInput): Promise<StaffMemberView[]> {
    await requireShop(this.shopRepo, shopId);
    const members = await this.repo.findByShopId(shopId, query);
    const services = await this.serviceStaffRepo.findServiceIdsByStaff(members.map((member) => member.id));
    return members.map((member) => toPublic({ ...member, serviceIds: services.get(member.id) ?? [] }));
  }

  async get(id: string): Promise<StaffMemberView> {
    const member = await requireStaff(this.repo, id);
    return toPublic({ ...member, serviceIds: await this.serviceStaffRepo.findServiceIds(id) });
  }

  async create(ownerId: string, shopId: string, input: CreateStaffMemberInput): Promise<StaffMemberView> {
    await requireOwnedShop(this.shopRepo, shopId, ownerId);
    const serviceIds = input.serviceIds ?? [];
    await this.assertShopServices(shopId, serviceIds);

    const member = await this.repo.create({
      shopId,
      name: input.name,
      email: input.email ?? null,
      role: input.role,
      color: input.color,
      isActive: input.isActive,
    });
    if (serviceIds.length > 0) await this.serviceStaffRepo.replaceForStaff(member.id, serviceIds);
    return { ...member, serviceIds };
  }

  async update(ownerId: string, id: string, input: UpdateStaffMemberInput): Promise<StaffMemberView> {
    const { member } = await requireOwnedStaff(this.repo, this.shopRepo, id, ownerId);
    if (member.role === 'owner' && (input.role !== undefined || input.isActive === false)) {
      throw new StaffMemberError("The owner's role and status can't be changed", 400);
    }

    const updated = await this.repo.update(id, input);
    if (!updated) throw new StaffMemberError('Staff member not found', 404);
    return { ...updated, serviceIds: await this.serviceStaffRepo.findServiceIds(id) };
  }

  /** Their bookings and payments are kept (staff set to null). */
  async delete(ownerId: string, id: string): Promise<void> {
    const { member } = await requireOwnedStaff(this.repo, this.shopRepo, id, ownerId);
    if (member.role === 'owner') throw new StaffMemberError("The owner can't be removed from the team", 409);
    await this.repo.delete(id);
  }

  private async assertShopServices(shopId: string, serviceIds: string[]): Promise<void> {
    if (serviceIds.length === 0) return;
    const shopServiceIds = new Set((await this.serviceRepo.findByShopId(shopId)).map((service) => service.id));
    if (serviceIds.some((serviceId) => !shopServiceIds.has(serviceId))) {
      throw new StaffMemberError('Every service must belong to this shop', 400);
    }
  }
}
