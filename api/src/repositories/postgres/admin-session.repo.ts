import { and, desc, eq, getTableColumns, gt, isNull, ne, sql } from 'drizzle-orm';
import type { AdminSessionEntity, AdminSessionWithAdmin, IAdminSessionRepo, NewAdminSession } from '../interfaces.js';
import type { Database } from '../../db/index.js';
import { admins, adminSessions } from '../../db/schema.js';
import { firstOrNull, firstOrThrow } from './utils.js';

export class PgAdminSessionRepo implements IAdminSessionRepo {
  constructor(private db: Database) {}

  async create(session: NewAdminSession): Promise<AdminSessionEntity> {
    const rows = await this.db.insert(adminSessions).values(session).returning();
    return firstOrThrow(rows, 'admin_sessions');
  }

  async findById(id: string): Promise<AdminSessionEntity | null> {
    const rows = await this.db.select().from(adminSessions).where(eq(adminSessions.id, id));
    return firstOrNull(rows);
  }

  async findValidByHash(tokenHash: string): Promise<AdminSessionEntity | null> {
    const rows = await this.db
      .select()
      .from(adminSessions)
      .where(and(
        eq(adminSessions.tokenHash, tokenHash),
        isNull(adminSessions.revokedAt),
        gt(adminSessions.expiresAt, new Date()),
      ));
    return firstOrNull(rows);
  }

  async findActiveByAdminId(adminId: string): Promise<AdminSessionEntity[]> {
    return this.db
      .select()
      .from(adminSessions)
      .where(and(
        eq(adminSessions.adminId, adminId),
        isNull(adminSessions.revokedAt),
        gt(adminSessions.expiresAt, new Date()),
      ))
      .orderBy(desc(adminSessions.lastSeenAt));
  }

  async findAllActive(): Promise<AdminSessionWithAdmin[]> {
    return this.db
      .select({
        ...getTableColumns(adminSessions),
        adminName: sql<string>`${admins.firstName} || ' ' || ${admins.lastName}`,
        adminEmail: admins.email,
      })
      .from(adminSessions)
      .innerJoin(admins, eq(adminSessions.adminId, admins.id))
      .where(and(isNull(adminSessions.revokedAt), gt(adminSessions.expiresAt, new Date())))
      .orderBy(desc(adminSessions.lastSeenAt));
  }

  async revokeAny(id: string): Promise<string | null> {
    const rows = await this.db.update(adminSessions)
      .set({ revokedAt: new Date() })
      .where(and(eq(adminSessions.id, id), isNull(adminSessions.revokedAt)))
      .returning({ adminId: adminSessions.adminId });
    return rows[0]?.adminId ?? null;
  }

  async touch(id: string): Promise<void> {
    await this.db.update(adminSessions)
      .set({ lastSeenAt: new Date() })
      .where(eq(adminSessions.id, id));
  }

  async revoke(adminId: string, id: string): Promise<boolean> {
    const result = await this.db.update(adminSessions)
      .set({ revokedAt: new Date() })
      .where(and(eq(adminSessions.id, id), eq(adminSessions.adminId, adminId), isNull(adminSessions.revokedAt)))
      .returning({ id: adminSessions.id });
    return result.length > 0;
  }

  async revokeAllExcept(adminId: string, keepId: string | null): Promise<number> {
    const result = await this.db.update(adminSessions)
      .set({ revokedAt: new Date() })
      .where(and(
        eq(adminSessions.adminId, adminId),
        isNull(adminSessions.revokedAt),
        keepId ? ne(adminSessions.id, keepId) : undefined,
      ))
      .returning({ id: adminSessions.id });
    return result.length;
  }
}
