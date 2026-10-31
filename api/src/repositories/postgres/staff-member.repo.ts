import { and, asc, eq, inArray } from 'drizzle-orm';
import type { IStaffMemberRepo, NewStaffMember, StaffMemberEntity, UpdateOf } from '../interfaces.js';
import type { StaffMemberListQueryInput } from '../../contracts/v1/staff-member/staff-member.requests.js';
import type { Database } from '../../db/index.js';
import { serviceStaff, staffMembers } from '../../db/schema.js';
import { firstOrNull, firstOrThrow } from './utils.js';

export class PgStaffMemberRepo implements IStaffMemberRepo {
  constructor(private db: Database) {}

  async create(member: NewStaffMember): Promise<StaffMemberEntity> {
    const rows = await this.db.insert(staffMembers).values(member).returning();
    return firstOrThrow(rows, 'staff_members');
  }

  async findById(id: string): Promise<StaffMemberEntity | null> {
    const rows = await this.db.select().from(staffMembers).where(eq(staffMembers.id, id));
    return firstOrNull(rows);
  }

  async findByShopId(shopId: string, query: StaffMemberListQueryInput = {}): Promise<StaffMemberEntity[]> {
    const performers = query.serviceId
      ? this.db.select({ id: serviceStaff.staffId }).from(serviceStaff).where(eq(serviceStaff.serviceId, query.serviceId))
      : undefined;

    return this.db
      .select()
      .from(staffMembers)
      .where(and(
        eq(staffMembers.shopId, shopId),
        query.isActive !== undefined ? eq(staffMembers.isActive, query.isActive) : undefined,
        performers ? inArray(staffMembers.id, performers) : undefined,
      ))
      .orderBy(asc(staffMembers.createdAt));
  }

  async findByShopAndUser(shopId: string, userId: string): Promise<StaffMemberEntity | null> {
    const rows = await this.db
      .select()
      .from(staffMembers)
      .where(and(eq(staffMembers.shopId, shopId), eq(staffMembers.userId, userId)));
    return firstOrNull(rows);
  }

  async findByUserId(userId: string): Promise<StaffMemberEntity[]> {
    return this.db
      .select()
      .from(staffMembers)
      .where(eq(staffMembers.userId, userId))
      .orderBy(asc(staffMembers.createdAt));
  }

  async update(id: string, data: UpdateOf<StaffMemberEntity>): Promise<StaffMemberEntity | null> {
    const rows = await this.db.update(staffMembers)
      .set(data)
      .where(eq(staffMembers.id, id))
      .returning();
    return firstOrNull(rows);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.delete(staffMembers).where(eq(staffMembers.id, id)).returning({ id: staffMembers.id });
    return result.length > 0;
  }
}
