import { and, count, desc, eq, ilike, or, sql, type SQL } from 'drizzle-orm';
import type { IOwnerProfileRepo, NewOwnerProfile, OwnerProfileEntity, OwnerWithProfile, PaginatedResult, UpdateOf } from '../interfaces.js';
import type { AdminOwnerListQueryInput } from '../../contracts/v1/admin/admin.management.js';
import type { Database } from '../../db/index.js';
import { ownerProfiles, shops, users } from '../../db/schema.js';
import { countOf, firstOrNull, firstOrThrow, offsetOf } from './utils.js';

const shopsCount = sql<number>`(select count(*) from ${shops} where ${shops.ownerId} = ${users.id})`.mapWith(Number);

export class PgOwnerProfileRepo implements IOwnerProfileRepo {
  constructor(private db: Database) {}

  async create(profile: NewOwnerProfile): Promise<OwnerProfileEntity> {
    const rows = await this.db.insert(ownerProfiles).values(profile).returning();
    return firstOrThrow(rows, 'owner_profiles');
  }

  async findByUserId(userId: string): Promise<OwnerProfileEntity | null> {
    const rows = await this.db.select().from(ownerProfiles).where(eq(ownerProfiles.userId, userId));
    return firstOrNull(rows);
  }

  async update(userId: string, data: Omit<UpdateOf<OwnerProfileEntity>, 'userId'>): Promise<OwnerProfileEntity | null> {
    const rows = await this.db.update(ownerProfiles)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(ownerProfiles.userId, userId))
      .returning();
    return firstOrNull(rows);
  }

  async findAllWithUser(query: AdminOwnerListQueryInput): Promise<PaginatedResult<OwnerWithProfile>> {
    const conditions: (SQL | undefined)[] = [];
    if (query.search) {
      const search = `%${query.search}%`;
      conditions.push(or(
        ilike(users.firstName, search),
        ilike(users.lastName, search),
        ilike(users.email, search),
        ilike(ownerProfiles.companyName, search),
      ));
    }
    if (query.onboardingStep) conditions.push(eq(ownerProfiles.onboardingStep, query.onboardingStep));
    const whereClause = and(...conditions);

    const countResult = await this.db
      .select({ value: count() })
      .from(ownerProfiles)
      .innerJoin(users, eq(ownerProfiles.userId, users.id))
      .where(whereClause);

    const rows = await this.db
      .select({ user: users, profile: ownerProfiles, shopsCount })
      .from(ownerProfiles)
      .innerJoin(users, eq(ownerProfiles.userId, users.id))
      .where(whereClause)
      .orderBy(desc(ownerProfiles.createdAt))
      .limit(query.limit)
      .offset(offsetOf(query.page, query.limit));

    return {
      data: rows,
      total: countOf(countResult),
      page: query.page,
      limit: query.limit,
    };
  }

  async findWithUser(userId: string): Promise<OwnerWithProfile | null> {
    const rows = await this.db
      .select({ user: users, profile: ownerProfiles, shopsCount })
      .from(ownerProfiles)
      .innerJoin(users, eq(ownerProfiles.userId, users.id))
      .where(eq(ownerProfiles.userId, userId));
    return firstOrNull(rows);
  }
}
