import { asc, eq } from 'drizzle-orm';
import type { IRoleRepo, RoleEntity, RoleName } from '../interfaces.js';
import type { Database } from '../../db/index.js';
import { roles } from '../../db/schema.js';
import { firstOrNull } from './utils.js';

export class PgRoleRepo implements IRoleRepo {
  constructor(private db: Database) {}

  async findById(id: string): Promise<RoleEntity | null> {
    const rows = await this.db.select().from(roles).where(eq(roles.id, id));
    return firstOrNull(rows);
  }

  async findByName(name: RoleName): Promise<RoleEntity | null> {
    const rows = await this.db.select().from(roles).where(eq(roles.name, name));
    return firstOrNull(rows);
  }

  async findAll(): Promise<RoleEntity[]> {
    return this.db.select().from(roles).orderBy(asc(roles.name));
  }
}
