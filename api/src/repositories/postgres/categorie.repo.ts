import { asc, eq } from 'drizzle-orm';
import type { CategorieEntity, ICategorieRepo, NewCategorie, UpdateOf } from '../interfaces.js';
import type { Database } from '../../db/index.js';
import { categories } from '../../db/schema.js';
import { firstOrNull, firstOrThrow } from './utils.js';

export class PgCategorieRepo implements ICategorieRepo {
  constructor(private db: Database) {}

  async create(categorie: NewCategorie): Promise<CategorieEntity> {
    const rows = await this.db.insert(categories).values(categorie).returning();
    return firstOrThrow(rows, 'categories');
  }

  async findById(id: string): Promise<CategorieEntity | null> {
    const rows = await this.db.select().from(categories).where(eq(categories.id, id));
    return firstOrNull(rows);
  }

  async findByName(name: string): Promise<CategorieEntity | null> {
    const rows = await this.db.select().from(categories).where(eq(categories.name, name));
    return firstOrNull(rows);
  }

  async findAll(): Promise<CategorieEntity[]> {
    return this.db.select().from(categories).orderBy(asc(categories.name));
  }

  async update(id: string, data: UpdateOf<CategorieEntity>): Promise<CategorieEntity | null> {
    const rows = await this.db.update(categories)
      .set(data)
      .where(eq(categories.id, id))
      .returning();
    return firstOrNull(rows);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.delete(categories).where(eq(categories.id, id)).returning({ id: categories.id });
    return result.length > 0;
  }
}
