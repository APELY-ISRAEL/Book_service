// ── Shared helpers for the Postgres repositories ──
// With `noUncheckedIndexedAccess`, `const [row] = await ...` is `T | undefined`.

/** First row or null (SELECT / UPDATE ... RETURNING). */
export const firstOrNull = <T>(rows: T[]): T | null => rows[0] ?? null;

/** First row, which must exist (INSERT ... RETURNING). */
export function firstOrThrow<T>(rows: T[], table: string): T {
  const row = rows[0];
  if (!row) throw new Error(`Insert into "${table}" returned no row`);
  return row;
}

/** Value of a `select({ value: count() })` query. */
export const countOf = (rows: { value: number }[]): number => rows[0]?.value ?? 0;

export const offsetOf = (page: number, limit: number): number => (page - 1) * limit;
