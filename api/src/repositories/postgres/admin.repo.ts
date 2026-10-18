import { eq, and, ne, ilike, or, count } from 'drizzle-orm';
import type { AdminEntity } from '../../entities/index.js';
import type { IAdminRepo, PaginatedResult, UpdateOf } from '../interfaces.js';
import type { PaginationQueryInput } from '../../contracts/v1/admin/index.js';
import type { Database } from '../../db/index.js';
import { admins } from '../../db/schema.js';
import { countOf, firstOrNull, firstOrThrow, offsetOf } from './utils.js';

export class PgAdminRepo implements IAdminRepo {
  constructor(private db: Database) {}

  async create(admin: AdminEntity): Promise<AdminEntity> {
    const rows = await this.db.insert(admins).values(admin).returning();
    return firstOrThrow(rows, 'admins');
  }

  async findById(id: string): Promise<AdminEntity | null> {
    const rows = await this.db.select().from(admins).where(eq(admins.id, id));
    return firstOrNull(rows);
  }

  async findByEmail(email: string): Promise<AdminEntity | null> {
    const rows = await this.db.select().from(admins).where(eq(admins.email, email));
    return firstOrNull(rows);
  }

  async findByPhone(phoneNumber: string): Promise<AdminEntity | null> {
    const rows = await this.db.select().from(admins).where(eq(admins.phoneNumber, phoneNumber));
    return firstOrNull(rows);
  }

  async findAll(query: PaginationQueryInput): Promise<PaginatedResult<AdminEntity>> {
    const offset = offsetOf(query.page, query.limit);

    let whereClause;
    if (query.search) {
      const search = `%${query.search}%`;
      whereClause = or(
        ilike(admins.firstName, search),
        ilike(admins.lastName, search),
        ilike(admins.email, search),
      );
    }

    const countResult = await this.db
      .select({ value: count() })
      .from(admins)
      .where(whereClause);

    const rows = await this.db
      .select()
      .from(admins)
      .where(whereClause)
      .limit(query.limit)
      .offset(offset);

    return {
      data: rows,
      total: countOf(countResult),
      page: query.page,
      limit: query.limit,
    };
  }

  async update(id: string, data: UpdateOf<AdminEntity>): Promise<AdminEntity | null> {
    const rows = await this.db.update(admins)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(admins.id, id))
      .returning();
    return firstOrNull(rows);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.delete(admins).where(eq(admins.id, id)).returning({ id: admins.id });
    return result.length > 0;
  }

  async countActiveSuperAdmins(excludeId?: string): Promise<number> {
    const conditions = [eq(admins.role, 'super_admin'), eq(admins.isActive, true)];
    if (excludeId) conditions.push(ne(admins.id, excludeId));

    const result = await this.db
      .select({ value: count() })
      .from(admins)
      .where(and(...conditions));
    return countOf(result);
  }
}