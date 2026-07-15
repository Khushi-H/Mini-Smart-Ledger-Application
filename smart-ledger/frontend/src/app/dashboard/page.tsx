'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useDateAnchor } from '@/hooks/useDateAnchor';
import { api, Transaction } from '@/lib/api';
import { isSameMonth, monthLabel, toISODate } from '@/lib/date';
import StatCard from '@/components/StatCard';
import TransactionForm from '@/components/TransactionForm';
import CategoryChart from '@/components/CategoryChart';

export default function DashboardPage() {
  const { token } = useAuth();
  const { anchorDate, effectiveDate } = useDateAnchor();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [safetyBuffer, setSafetyBuffer] = useState(0);

  const refresh = useCallback(() => {
    if (!token) return;
    api.getTransactions(token).then((tx) => {
      setTransactions(tx);
    });
  }, [token]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (!token) return;
    api.getProfile(token).then((p) => setSafetyBuffer(p.monthlySafetyBuffer || 0));
  }, [token]);

  // Issue  fix: the dashboard used to sum every transaction ever entered
  // (a cumulative, all-time total) for "Total income" / "Total expenses",
  // which drifted further from reality every month and disagreed with how
  // the Time Machine computes historical balances. Now:
  //  - "Balance" / "Safe to spend" stay a true running total up to the
  //    active date (today, or whatever date the Time Machine slider is
  //    parked on - the global anchor), matching the Time Machine's math.
  //  - "Total income" / "Total expenses" are scoped to just the active
  //    month, so they reset each month instead of growing forever.
  const anchorISO = toISODate(effectiveDate);
  const upToAnchor = useMemo(
    () => transactions.filter((t) => t.date <= anchorISO),
    [transactions, anchorISO],
  );
  const monthTransactions = useMemo(
    () => upToAnchor.filter((t) => isSameMonth(t.date, effectiveDate)),
    [upToAnchor, effectiveDate],
  );

  const balance = upToAnchor.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0);
  const income = monthTransactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = monthTransactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const safeToSpend = balance - safetyBuffer;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Overview</h1>
        <p className="text-muted text-sm mt-1">
          {anchorDate ? (
            <>Viewing {monthLabel(effectiveDate)}, as of the Time Machine date you selected.</>
          ) : (
            <>Your money, at a glance for {monthLabel(effectiveDate)}.</>
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Balance" value={`₹${balance.toLocaleString()}`} accent={balance >= 0 ? 'teal' : 'rose'} />
        <StatCard label="Total income" value={`₹${income.toLocaleString()}`} accent="teal" />
        <StatCard label="Total expenses" value={`₹${expense.toLocaleString()}`} accent="rose" />
        <StatCard
          label="Safe to spend"
          value={`₹${safeToSpend.toLocaleString()}`}
          accent={safeToSpend >= 0 ? 'gold' : 'rose'}
        />
      </div>
      {safetyBuffer > 0 && (
        <p className="text-xs text-muted -mt-4">
          &quot;Safe to spend&quot; keeps your ₹{safetyBuffer.toLocaleString()} monthly buffer aside. Change it anytime
          in{' '}
          <Link href="/dashboard/settings" className="text-gold hover:underline">
            Settings
          </Link>
          .
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.3fr] gap-6">
        <TransactionForm onCreated={refresh} />
        <CategoryChart transactions={monthTransactions} />
      </div>

      <p className="text-xs text-muted text-center">
        Looking for your full transaction history?{' '}
        <Link href="/dashboard/transactions" className="text-gold hover:underline">
          View all transactions →
        </Link>
      </p>
    </div>
  );
}