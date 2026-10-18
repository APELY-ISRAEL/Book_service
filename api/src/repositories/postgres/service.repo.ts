import { and, asc, count, desc, eq, gte, ilike, lte, or, type SQL } from 'drizzle-orm';
import type { IServiceRepo, NewService, PaginatedResult, ServiceEntity, UpdateOf } from '../interfaces.js';
import type { ServiceListQueryInput } from '../../contracts/v1/service/service.requests.js';
import type { Database } from '../../db/index.js';
import { services } from '../../db/schema.js';
import { countOf, firstOrNull, firstOrThrow, offsetOf } from './utils.js';

export class PgServiceRepo implements IServiceRepo {
  constructor(private db: Database) {}

  async create(service: NewService): Promise<ServiceEntity> {
    const rows = await this.db.insert(services).values(service).returning();
    return firstOrThrow(rows, 'services');
  }

  async findById(id: string): Promise<ServiceEntity | null> {
    const rows = await this.db.select().from(services).where(eq(services.id, id));
    return firstOrNull(rows);
  }

  async findByShopId(shopId: string, onlyActive = false): Promise<ServiceEntity[]> {
    return this.db
      .select()
      .from(services)
      .where(and(
        eq(services.shopId, shopId),
        onlyActive ? eq(services.isActive, true) : undefined,
      ))
      .orderBy(asc(services.name));
  }

  async findAll(query: ServiceListQueryInput): Promise<PaginatedResult<ServiceEntity>> {
    const conditions: (SQL | undefined)[] = [];
    if (query.search) {
      const search = `%${query.search}%`;
      conditions.push(or(ilike(services.name, search), ilike(services.description, search)));
    }
    if (query.shopId) conditions.push(eq(services.shopId, query.shopId));
    if (query.isActive !== undefined) conditions.push(eq(services.isActive, query.isActive));
    if (query.minPrice !== undefined) conditions.push(gte(services.price, query.minPrice));
    if (query.maxPrice !== undefined) conditions.push(lte(services.price, query.maxPrice));
    const whereClause = and(...conditions);

    const countResult = await this.db
      .select({ value: count() })
      .from(services)
      .where(whereClause);

    const rows = await this.db
      .select()
      .from(services)
      .where(whereClause)
      .orderBy(desc(services.createdAt))
      .limit(query.limit)
      .offset(offsetOf(query.page, query.limit));

    return {
      data: rows,
      total: countOf(countResult),
      page: query.page,
      limit: query.limit,
    };
  }

  async update(id: string, data: UpdateOf<ServiceEntity>): Promise<ServiceEntity | null> {
    const rows = await this.db.update(services)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(services.id, id))
      .returning();
    return firstOrNull(rows);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.delete(services).where(eq(services.id, id)).returning({ id: services.id });
    return result.length > 0;
  }
}
