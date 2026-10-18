import type { CategorieEntity, ICategorieRepo } from '../repositories/interfaces.js';
import type { CreateCategorieInput, UpdateCategorieInput } from '../contracts/v1/categorie/index.js';
import { AppError, isForeignKeyViolation } from '../lib/errors.js';

export class CategorieError extends AppError {}

export class CategorieService {
  constructor(private repo: ICategorieRepo) {}

  async list(): Promise<CategorieEntity[]> {
    return this.repo.findAll();
  }

  async get(id: string): Promise<CategorieEntity> {
    const categorie = await this.repo.findById(id);
    if (!categorie) throw new CategorieError('Category not found', 404);
    return categorie;
  }

  async create(input: CreateCategorieInput): Promise<CategorieEntity> {
    if (await this.repo.findByName(input.name)) {
      throw new CategorieError('A category with this name already exists', 409);
    }
    return this.repo.create({ name: input.name, description: input.description ?? null });
  }

  async update(id: string, input: UpdateCategorieInput): Promise<CategorieEntity> {
    const categorie = await this.get(id);
    if (input.name && input.name !== categorie.name && await this.repo.findByName(input.name)) {
      throw new CategorieError('A category with this name already exists', 409);
    }
    const updated = await this.repo.update(id, input);
    if (!updated) throw new CategorieError('Category not found', 404);
    return updated;
  }

  async delete(id: string): Promise<void> {
    await this.get(id);
    try {
      await this.repo.delete(id);
    } catch (err) {
      // shops.category_id is ON DELETE RESTRICT.
      if (isForeignKeyViolation(err)) throw new CategorieError('Category is still used by shops', 409);
      throw err;
    }
  }
}
