// Shared helpers for filtering Transaction.date (stored as an ISO
// "yyyy-mm-dd" string) precisely to a single calendar month/year.
//
// These exist so any module that needs "this month's transactions" (the
// Budgets module today, potentially others later) does it the same,
// correct way instead of re-deriving ad-hoc date math per-module.

/** Zero-padded ISO date string for the 1st of the month containing `reference`. */
function firstOfMonth(reference: Date): string {
  return `${reference.getFullYear()}-${String(reference.getMonth() + 1).padStart(2, '0')}-01`;
}

/**
 * Returns the [start, end) bounds (both ISO "yyyy-mm-dd" strings) for the
 * calendar month containing `reference`. `end` is EXCLUSIVE (the 1st of the
 * following month), so callers should filter with `start <= date < end`.
 */
export function monthRange(reference: Date = new Date()): { start: string; end: string } {
  const start = firstOfMonth(reference);
  const nextMonth = new Date(reference.getFullYear(), reference.getMonth() + 1, 1);
  const end = firstOfMonth(nextMonth);
  return { start, end };
}

/**
 * True if `isoDate` ("yyyy-mm-dd") falls within the same calendar month
 * and year as `reference`. This is the precise per-month/year filter the
 * Budgets module (and anything else that needs "this month only" data)
 * should use - it has both a lower AND an upper bound, so transactions
 * from a different month (past OR future) never leak in.
 */
export function isInMonth(isoDate: string, reference: Date = new Date()): boolean {
  const { start, end } = monthRange(reference);
  return isoDate >= start && isoDate < end;
}