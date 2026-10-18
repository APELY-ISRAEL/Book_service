import { and, asc, count, eq, max } from 'drizzle-orm';
import type { IServicePhotoRepo, NewServicePhoto, ServicePhotoEntity, UpdateOf } from '../interfaces.js';
import type { Database } from '../../db/index.js';
import { photosServices } from '../../db/schema.js';
import { countOf, firstOrNull, firstOrThrow } from './utils.js';

export class PgServicePhotoRepo implements IServicePhotoRepo {
  constructor(private db: Database) {}

  async create(photo: NewServicePhoto): Promise<ServicePhotoEntity> {
    const rows = await this.db.insert(photosServices).values(photo).returning();
    return firstOrThrow(rows, 'photos_services');
  }

  async findById(id: string): Promise<ServicePhotoEntity | null> {
    const rows = await this.db.select().from(photosServices).where(eq(photosServices.id, id));
    return firstOrNull(rows);
  }

  async findByServiceId(serviceId: string): Promise<ServicePhotoEntity[]> {
    return this.db
      .select()
      .from(photosServices)
      .where(eq(photosServices.serviceId, serviceId))
      .orderBy(asc(photosServices.position), asc(photosServices.createdAt));
  }

  async countByServiceId(serviceId: string): Promise<number> {
    const result = await this.db
      .select({ value: count() })
      .from(photosServices)
      .where(eq(photosServices.serviceId, serviceId));
    return countOf(result);
  }

  async nextPosition(serviceId: string): Promise<number> {
    const rows = await this.db
      .select({ value: max(photosServices.position) })
      .from(photosServices)
      .where(eq(photosServices.serviceId, serviceId));
    const current = rows[0]?.value;
    return current === null || current === undefined ? 0 : current + 1;
  }

  async update(id: string, data: UpdateOf<ServicePhotoEntity>): Promise<ServicePhotoEntity | null> {
    const rows = await this.db.update(photosServices)
      .set(data)
      .where(eq(photosServices.id, id))
      .returning();
    return firstOrNull(rows);
  }

  async reorder(serviceId: string, photoIds: string[]): Promise<ServicePhotoEntity[]> {
    await this.db.transaction(async (tx) => {
      for (const [position, id] of photoIds.entries()) {
        await tx.update(photosServices)
          .set({ position })
          .where(and(eq(photosServices.id, id), eq(photosServices.serviceId, serviceId)));
      }
    });
    return this.findByServiceId(serviceId);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.delete(photosServices).where(eq(photosServices.id, id)).returning({ id: photosServices.id });
    return result.length > 0;
  }
}
