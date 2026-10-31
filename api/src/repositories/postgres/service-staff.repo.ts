import { eq, inArray } from 'drizzle-orm';
import type { IServiceStaffRepo } from '../interfaces.js';
import type { Database } from '../../db/index.js';
import { serviceStaff } from '../../db/schema.js';

export class PgServiceStaffRepo implements IServiceStaffRepo {
  constructor(private db: Database) {}

  async findStaffIds(serviceId: string): Promise<string[]> {
    const rows = await this.db
      .select({ staffId: serviceStaff.staffId })
      .from(serviceStaff)
      .where(eq(serviceStaff.serviceId, serviceId));
    return rows.map((row) => row.staffId);
  }

  async findServiceIds(staffId: string): Promise<string[]> {
    const rows = await this.db
      .select({ serviceId: serviceStaff.serviceId })
      .from(serviceStaff)
      .where(eq(serviceStaff.staffId, staffId));
    return rows.map((row) => row.serviceId);
  }

  async findServiceIdsByStaff(staffIds: string[]): Promise<Map<string, string[]>> {
    const result = new Map<string, string[]>(staffIds.map((id) => [id, []]));
    if (staffIds.length === 0) return result;

    const rows = await this.db.select().from(serviceStaff).where(inArray(serviceStaff.staffId, staffIds));
    for (const row of rows) result.get(row.staffId)?.push(row.serviceId);
    return result;
  }

  async replaceForService(serviceId: string, staffIds: string[]): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx.delete(serviceStaff).where(eq(serviceStaff.serviceId, serviceId));
      if (staffIds.length > 0) {
        await tx.insert(serviceStaff).values([...new Set(staffIds)].map((staffId) => ({ serviceId, staffId })));
      }
    });
  }

  async replaceForStaff(staffId: string, serviceIds: string[]): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx.delete(serviceStaff).where(eq(serviceStaff.staffId, staffId));
      if (serviceIds.length > 0) {
        await tx.insert(serviceStaff).values([...new Set(serviceIds)].map((serviceId) => ({ serviceId, staffId })));
      }
    });
  }
}
