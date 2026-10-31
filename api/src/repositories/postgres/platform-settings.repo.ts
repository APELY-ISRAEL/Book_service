import { eq } from 'drizzle-orm';
import type { IPlatformSettingsRepo, PlatformSettingsEntity, UpdateOf } from '../interfaces.js';
import type { Database } from '../../db/index.js';
import { platformSettings } from '../../db/schema.js';
import { firstOrNull } from './utils.js';

export class PgPlatformSettingsRepo implements IPlatformSettingsRepo {
  constructor(private db: Database) {}

  async find(): Promise<PlatformSettingsEntity | null> {
    const rows = await this.db.select().from(platformSettings).limit(1);
    return firstOrNull(rows);
  }

  async update(data: UpdateOf<PlatformSettingsEntity>): Promise<PlatformSettingsEntity | null> {
    const current = await this.find();
    if (!current) return null;

    const rows = await this.db.update(platformSettings)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(platformSettings.id, current.id))
      .returning();
    return firstOrNull(rows);
  }
}
