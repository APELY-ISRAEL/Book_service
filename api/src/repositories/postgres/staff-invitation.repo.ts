import { and, desc, eq, gt, isNull } from 'drizzle-orm';
import type { IStaffInvitationRepo, NewStaffInvitation, StaffInvitationEntity } from '../interfaces.js';
import type { Database } from '../../db/index.js';
import { staffInvitations } from '../../db/schema.js';
import { firstOrNull, firstOrThrow } from './utils.js';

export class PgStaffInvitationRepo implements IStaffInvitationRepo {
  constructor(private db: Database) {}

  async create(invitation: NewStaffInvitation): Promise<StaffInvitationEntity> {
    const rows = await this.db.insert(staffInvitations).values(invitation).returning();
    return firstOrThrow(rows, 'staff_invitations');
  }

  async findById(id: string): Promise<StaffInvitationEntity | null> {
    const rows = await this.db.select().from(staffInvitations).where(eq(staffInvitations.id, id));
    return firstOrNull(rows);
  }

  async findByShopId(shopId: string): Promise<StaffInvitationEntity[]> {
    return this.db
      .select()
      .from(staffInvitations)
      .where(eq(staffInvitations.shopId, shopId))
      .orderBy(desc(staffInvitations.createdAt));
  }

  async findValidByHash(tokenHash: string): Promise<StaffInvitationEntity | null> {
    const rows = await this.db
      .select()
      .from(staffInvitations)
      .where(and(
        eq(staffInvitations.tokenHash, tokenHash),
        isNull(staffInvitations.acceptedAt),
        gt(staffInvitations.expiresAt, new Date()),
      ));
    return firstOrNull(rows);
  }

  async findPendingByEmail(shopId: string, email: string): Promise<StaffInvitationEntity | null> {
    const rows = await this.db
      .select()
      .from(staffInvitations)
      .where(and(
        eq(staffInvitations.shopId, shopId),
        eq(staffInvitations.email, email.toLowerCase()),
        isNull(staffInvitations.acceptedAt),
        gt(staffInvitations.expiresAt, new Date()),
      ))
      .limit(1);
    return firstOrNull(rows);
  }

  async markAccepted(id: string): Promise<void> {
    await this.db.update(staffInvitations)
      .set({ acceptedAt: new Date() })
      .where(eq(staffInvitations.id, id));
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.delete(staffInvitations).where(eq(staffInvitations.id, id)).returning({ id: staffInvitations.id });
    return result.length > 0;
  }
}
