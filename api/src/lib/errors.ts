// ── Application errors ──
// Services throw an AppError subclass (UserError, ShopError, ...) with the HTTP
// status to return. The global error handler in server.ts turns it into
// `{ error: message }`, so controllers don't need a try/catch per route.

export class AppError extends Error {
  constructor(message: string, public statusCode: number = 400) {
    super(message);
    this.name = new.target.name;
  }
}

// ── Postgres error codes ──
// postgres-js errors carry `code`; drizzle may wrap them in `cause`.

function pgErrorCode(err: unknown): string | undefined {
  if (typeof err !== 'object' || err === null) return undefined;
  const direct = (err as { code?: unknown }).code;
  if (typeof direct === 'string') return direct;
  const cause = (err as { cause?: unknown }).cause;
  if (typeof cause === 'object' && cause !== null) {
    const nested = (cause as { code?: unknown }).code;
    if (typeof nested === 'string') return nested;
  }
  return undefined;
}

export const isUniqueViolation = (err: unknown) => pgErrorCode(err) === '23505';
// 23503: foreign_key_violation; 23001: restrict_violation (ON DELETE RESTRICT).
export const isForeignKeyViolation = (err: unknown) => ['23503', '23001'].includes(pgErrorCode(err) ?? '');
