import type { CategorieEntity, ICategorieRepo, IAuditLogRepo } from '../repositories/interfaces.js';
import { recordAudit } from './audit-log.service.js';
import type { CreateCategorieInput, UpdateCategorieInput } from '../contracts/v1/categorie/index.js';
import { AppError, isForeignKeyViolation } from '../lib/errors.js';

export class CategorieError extends AppError {}

export class CategorieService {
  constructor(private repo: ICategorieRepo, private auditLogRepo: IAuditLogRepo) {}

  async list(): Promise<CategorieEntity[]> {
    return this.repo.findAll();
  }

  async get(id: string): Promise<CategorieEntity> {
    const categorie = await this.repo.findById(id);
    if (!categorie) throw new CategorieError('Category not found', 404);
    return categorie;
  }

  async create(adminId: string, input: CreateCategorieInput): Promise<CategorieEntity> {
    if (await this.repo.findByName(input.name)) {
      throw new CategorieError('A category with this name already exists', 409);
    }
    const created = await this.repo.create({ name: input.name, description: input.description ?? null });
    await recordAudit(this.auditLogRepo, adminId, { action: 'category.create', targetType: 'category', targetId: created.id, details: { name: created.name } });
    return created;
  }

  async update(adminId: string, id: string, input: UpdateCategorieInput): Promise<CategorieEntity> {
    const categorie = await this.get(id);
    if (input.name && input.name !== categorie.name && await this.repo.findByName(input.name)) {
      throw new CategorieError('A category with this name already exists', 409);
    }
    const updated = await this.repo.update(id, input);
    if (!updated) throw new CategorieError('Category not found', 404);
    await recordAudit(this.auditLogRepo, adminId, { action: 'category.update', targetType: 'category', targetId: id, details: { name: updated.name } });
    return updated;
  }

  async delete(adminId: string, id: string): Promise<void> {
    const categorie = await this.get(id);
    try {
      await this.repo.delete(id);
    } catch (err) {
      // shops.category_id is ON DELETE RESTRICT.
      if (isForeignKeyViolation(err)) throw new CategorieError('Category is still used by shops', 409);
      throw err;
    }
    await recordAudit(this.auditLogRepo, adminId, { action: 'category.delete', targetType: 'category', targetId: id, details: { name: categorie.name } });
  }
}
