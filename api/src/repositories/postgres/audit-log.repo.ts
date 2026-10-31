import { and, count, desc, eq, getTableColumns, gte, lte, sql, type SQL } from 'drizzle-orm';
import type { AuditLogEntity, AuditLogWithAdmin, IAuditLogRepo, NewAuditLog, PaginatedResult } from '../interfaces.js';
import type { AuditLogListQueryInput } from '../../contracts/v1/audit-log/audit-log.requests.js';
import type { Database } from '../../db/index.js';
import { admins, auditLogs } from '../../db/schema.js';
import { countOf, firstOrThrow, offsetOf } from './utils.js';

export class PgAuditLogRepo implements IAuditLogRepo {
  constructor(private db: Database) {}

  async create(log: NewAuditLog): Promise<AuditLogEntity> {
    const rows = await this.db.insert(auditLogs).values(log).returning();
    return firstOrThrow(rows, 'audit_logs');
  }

  async findAll(query: AuditLogListQueryInput): Promise<PaginatedResult<AuditLogWithAdmin>> {
    const conditions: (SQL | undefined)[] = [];
    if (query.adminId) conditions.push(eq(auditLogs.adminId, query.adminId));
    if (query.action) conditions.push(eq(auditLogs.action, query.action));
    if (query.targetType) conditions.push(eq(auditLogs.targetType, query.targetType));
    if (query.targetId) conditions.push(eq(auditLogs.targetId, query.targetId));
    if (query.from) conditions.push(gte(auditLogs.createdAt, new Date(query.from)));
    if (query.to) conditions.push(lte(auditLogs.createdAt, new Date(query.to)));
    const whereClause = and(...conditions);

    const countResult = await this.db
      .select({ value: count() })
      .from(auditLogs)
      .where(whereClause);

    const rows = await this.db
      .select({
        ...getTableColumns(auditLogs),
        // NULL || text is NULL: deleted admins give a null name.
        adminName: sql<string | null>`${admins.firstName} || ' ' || ${admins.lastName}`,
      })
      .from(auditLogs)
      .leftJoin(admins, eq(auditLogs.adminId, admins.id))
      .where(whereClause)
      .orderBy(desc(auditLogs.createdAt))
      .limit(query.limit)
      .offset(offsetOf(query.page, query.limit));

    return {
      data: rows,
      total: countOf(countResult),
      page: query.page,
      limit: query.limit,
    };
  }
}
