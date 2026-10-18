import { and, count, desc, eq, ilike, or, type SQL } from 'drizzle-orm';
import type { IShopRepo, NewShop, PaginatedResult, ShopEntity, UpdateOf } from '../interfaces.js';
import type { ShopListQueryInput } from '../../contracts/v1/shop/shop.requests.js';
import type { Database } from '../../db/index.js';
import { shops } from '../../db/schema.js';
import { countOf, firstOrNull, firstOrThrow, offsetOf } from './utils.js';

export class PgShopRepo implements IShopRepo {
  constructor(private db: Database) {}

  async create(shop: NewShop): Promise<ShopEntity> {
    const rows = await this.db.insert(shops).values(shop).returning();
    return firstOrThrow(rows, 'shops');
  }

  async findById(id: string): Promise<ShopEntity | null> {
    const rows = await this.db.select().from(shops).where(eq(shops.id, id));
    return firstOrNull(rows);
  }

  async findByOwnerId(ownerId: string): Promise<ShopEntity[]> {
    return this.db
      .select()
      .from(shops)
      .where(eq(shops.ownerId, ownerId))
      .orderBy(desc(shops.createdAt));
  }

  async findAll(query: ShopListQueryInput): Promise<PaginatedResult<ShopEntity>> {
    const conditions: (SQL | undefined)[] = [];
    if (query.search) {
      const search = `%${query.search}%`;
      conditions.push(or(ilike(shops.name, search), ilike(shops.description, search)));
    }
    if (query.categoryId) conditions.push(eq(shops.categoryId, query.categoryId));
    if (query.ville) conditions.push(ilike(shops.ville, `%${query.ville}%`));
    if (query.ownerId) conditions.push(eq(shops.ownerId, query.ownerId));
    const whereClause = and(...conditions);

    const countResult = await this.db
      .select({ value: count() })
      .from(shops)
      .where(whereClause);

    const rows = await this.db
      .select()
      .from(shops)
      .where(whereClause)
      .orderBy(desc(shops.createdAt))
      .limit(query.limit)
      .offset(offsetOf(query.page, query.limit));

    return {
      data: rows,
      total: countOf(countResult),
      page: query.page,
      limit: query.limit,
    };
  }

  async update(id: string, data: UpdateOf<ShopEntity>): Promise<ShopEntity | null> {
    const rows = await this.db.update(shops)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(shops.id, id))
      .returning();
    return firstOrNull(rows);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.delete(shops).where(eq(shops.id, id)).returning({ id: shops.id });
    return result.length > 0;
  }

  async countAll(): Promise<number> {
    const result = await this.db.select({ value: count() }).from(shops);
    return countOf(result);
  }
}
