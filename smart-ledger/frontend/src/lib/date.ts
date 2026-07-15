// Shared date helpers. Transaction.date is always an ISO "yyyy-mm-dd"
// string, so we do plain string comparisons here rather than building JS
// Date objects from it (which risks timezone drift). These are used by
// the Overview dashboard and the Time Machine to keep "current month" /
// "up to this date" scoping consistent and dynamic across the app.

/** Format a JS Date as an ISO "yyyy-mm-dd" string (local time, no TZ shift). */
export function toISODate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** The "yyyy-mm" key of an ISO date string, used to compare calendar months. */
export function monthKey(isoDate: string): string {
  return isoDate.slice(0, 7);
}

/** True if `isoDate` ("yyyy-mm-dd") falls in the same calendar month/year as `reference`. */
export function isSameMonth(isoDate: string, reference: Date): boolean {
  return monthKey(isoDate) === monthKey(toISODate(reference));
}

/** Human label like "August 2026" for a reference date. */
export function monthLabel(reference: Date): string {
  return reference.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}