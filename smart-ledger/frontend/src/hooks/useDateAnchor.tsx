'use client';

import { createContext, useContext, useMemo, useState, ReactNode } from 'react';
import { toISODate } from '@/lib/date';

type DateAnchorContextValue = {
  // ISO "yyyy-mm-dd" the user has scrubbed the Time Machine to, or null
  // when no override is active (meaning "today").
  anchorDate: string | null;
  setAnchorDate: (date: string | null) => void;
  // Convenience: anchorDate parsed to a Date, or "today" when unset.
  effectiveDate: Date;
};

const DateAnchorContext = createContext<DateAnchorContextValue | undefined>(undefined);

/**
 * Wraps the dashboard so pages can share one "which date are we looking
 * at" anchor. The Time Machine (Insights > Past) sets this as the user
 * drags the slider; the Overview dashboard reads it to scope its totals
 * to "everything valid up to that date" instead of always assuming
 * "today". Leaving the Insights page (or switching to What-if future)
 * resets it back to null/today.
 */
export function DateAnchorProvider({ children }: { children: ReactNode }) {
  const [anchorDate, setAnchorDate] = useState<string | null>(null);

  const value = useMemo<DateAnchorContextValue>(() => {
    const effectiveDate = anchorDate ? new Date(`${anchorDate}T00:00:00`) : new Date();
    return { anchorDate, setAnchorDate, effectiveDate };
  }, [anchorDate]);

  return <DateAnchorContext.Provider value={value}>{children}</DateAnchorContext.Provider>;
}

export function useDateAnchor() {
  const ctx = useContext(DateAnchorContext);
  if (!ctx) throw new Error('useDateAnchor must be used within a DateAnchorProvider');
  return ctx;
}

export { toISODate };