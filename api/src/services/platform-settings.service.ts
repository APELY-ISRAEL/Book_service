import type { IAuditLogRepo, IPlatformSettingsRepo, PlatformSettingsEntity } from '../repositories/interfaces.js';
import type { UpdatePlatformSettingsInput } from '../contracts/v1/platform-settings/index.js';
import { AppError } from '../lib/errors.js';
import { recordAudit } from './audit-log.service.js';

export class PlatformSettingsError extends AppError {}

/** The single platform settings row (created by `npm run db:seed`). */
export class PlatformSettingsService {
  constructor(private repo: IPlatformSettingsRepo, private auditLogRepo: IAuditLogRepo) {}

  /** Public subset; maintenance off when the seed hasn't run yet. */
  async status(): Promise<{ name: string; supportEmail: string; maintenance: boolean }> {
    const settings = await this.repo.find();
    if (!settings) return { name: 'Sérénité RDV', supportEmail: 'support@serenite-rdv.fr', maintenance: false };
    return { name: settings.name, supportEmail: settings.supportEmail, maintenance: settings.maintenance };
  }

  async get(): Promise<PlatformSettingsEntity> {
    const settings = await this.repo.find();
    if (!settings) throw new PlatformSettingsError('Platform settings are missing — run `npm run db:seed`', 500);
    return settings;
  }

  async update(adminId: string, input: UpdatePlatformSettingsInput): Promise<PlatformSettingsEntity> {
    const updated = await this.repo.update(input);
    if (!updated) throw new PlatformSettingsError('Platform settings are missing — run `npm run db:seed`', 500);

    await recordAudit(this.auditLogRepo, adminId, {
      action: 'settings.update',
      targetType: 'platform_settings',
      targetId: updated.id,
      details: { ...input },
    });
    return updated;
  }
}
