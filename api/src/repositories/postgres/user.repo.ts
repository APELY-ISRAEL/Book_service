import { and, eq, ilike, or, count, gte, ne, sql } from 'drizzle-orm';
import type { IUserRepo, PaginatedResult, UpdateOf, UserProfile } from '../interfaces.js';
import type { PaginationQueryInput } from '../../contracts/v1/admin/index.js';
import type { Database } from '../../db/index.js';
import { users } from '../../db/schema.js';
import { countOf, firstOrNull, firstOrThrow, offsetOf } from './utils.js';

export class PgUserRepo implements IUserRepo {
  constructor(private db: Database) {}

  async create(data: UserProfile): Promise<UserProfile> {
    const rows = await this.db.insert(users).values(data).returning();
    return firstOrThrow(rows, 'users');
  }

  async findById(id: string): Promise<UserProfile | null> {
    const rows = await this.db.select().from(users).where(eq(users.id, id));
    return firstOrNull(rows);
  }

  async findByEmail(email: string): Promise<UserProfile | null> {
    const rows = await this.db.select().from(users).where(eq(users.email, email));
    return firstOrNull(rows);
  }

  async findByPhone(phone: string): Promise<UserProfile | null> {
    const rows = await this.db.select().from(users).where(eq(users.phone, phone));
    return firstOrNull(rows);
  }

  async searchActive(query: string, excludeUserId: string, limit: number): Promise<UserProfile[]> {
    const search = `%${query}%`;
    return this.db
      .select()
      .from(users)
      .where(and(
        eq(users.isActive, true),
        ne(users.id, excludeUserId),
        or(
          ilike(users.firstName, search),
          ilike(users.lastName, search),
          ilike(users.email, search),
          ilike(sql<string>`concat(${users.firstName}, ' ', ${users.lastName})`, search),
        ),
      ))
      .limit(limit);
  }

  async update(id: string, data: UpdateOf<UserProfile>): Promise<UserProfile | null> {
    const rows = await this.db.update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return firstOrNull(rows);
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await this.db.update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(users.id, id));
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.delete(users).where(eq(users.id, id)).returning({ id: users.id });
    return result.length > 0;
  }

  async findAll(query: PaginationQueryInput): Promise<PaginatedResult<UserProfile>> {
    const offset = offsetOf(query.page, query.limit);

    let whereClause;
    if (query.search) {
      const search = `%${query.search}%`;
      whereClause = or(
        ilike(users.firstName, search),
        ilike(users.lastName, search),
        ilike(users.email, search),
        ilike(users.phone, search),
      );
    }

    const countResult = await this.db
      .select({ value: count() })
      .from(users)
      .where(whereClause);

    const rows = await this.db
      .select()
      .from(users)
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

  async countAll(): Promise<number> {
    const result = await this.db.select({ value: count() }).from(users);
    return countOf(result);
  }

  async countRecent(sinceDays: number): Promise<number> {
    const cutoff = new Date(Date.now() - sinceDays * 24 * 60 * 60 * 1000);
    const result = await this.db
      .select({ value: count() })
      .from(users)
      .where(gte(users.createdAt, cutoff));
    return countOf(result);
  }
}