import { and, asc, eq, gte, lte } from 'drizzle-orm';
import type { IShopClosureRepo, NewShopClosure, ShopClosureEntity, UpdateOf } from '../interfaces.js';
import type { ShopClosureListQueryInput } from '../../contracts/v1/shop-closure/shop-closure.requests.js';
import type { Database } from '../../db/index.js';
import { shopClosures } from '../../db/schema.js';
import { firstOrNull, firstOrThrow } from './utils.js';

export class PgShopClosureRepo implements IShopClosureRepo {
  constructor(private db: Database) {}

  async create(closure: NewShopClosure): Promise<ShopClosureEntity> {
    const rows = await this.db.insert(shopClosures).values(closure).returning();
    return firstOrThrow(rows, 'shop_closures');
  }

  async findById(id: string): Promise<ShopClosureEntity | null> {
    const rows = await this.db.select().from(shopClosures).where(eq(shopClosures.id, id));
    return firstOrNull(rows);
  }

  async findByShopId(shopId: string, query: ShopClosureListQueryInput = {}): Promise<ShopClosureEntity[]> {
    // Overlap of [fromDate, toDate] with [query.from, query.to] (dates compare as YYYY-MM-DD).
    return this.db
      .select()
      .from(shopClosures)
      .where(and(
        eq(shopClosures.shopId, shopId),
        query.to ? lte(shopClosures.fromDate, query.to) : undefined,
        query.from ? gte(shopClosures.toDate, query.from) : undefined,
      ))
      .orderBy(asc(shopClosures.fromDate));
  }

  async findCovering(shopId: string, date: string): Promise<ShopClosureEntity | null> {
    const rows = await this.db
      .select()
      .from(shopClosures)
      .where(and(
        eq(shopClosures.shopId, shopId),
        lte(shopClosures.fromDate, date),
        gte(shopClosures.toDate, date),
      ))
      .limit(1);
    return firstOrNull(rows);
  }

  async update(id: string, data: UpdateOf<ShopClosureEntity>): Promise<ShopClosureEntity | null> {
    const rows = await this.db.update(shopClosures)
      .set(data)
      .where(eq(shopClosures.id, id))
      .returning();
    return firstOrNull(rows);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.delete(shopClosures).where(eq(shopClosures.id, id)).returning({ id: shopClosures.id });
    return result.length > 0;
  }
}
