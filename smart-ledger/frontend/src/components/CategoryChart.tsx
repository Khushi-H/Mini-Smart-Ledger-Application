'use client';

import { Transaction } from '@/lib/api';

const BAR_COLORS = ['#F2B84B', '#7C6FF0', '#34D8B8', '#EF6B6B', '#5B8DEF', '#E7A6E0'];

export default function CategoryChart({ transactions }: { transactions: Transaction[] }) {
  const totals = new Map<string, number>();
  transactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => totals.set(t.category, (totals.get(t.category) || 0) + t.amount));

  const rows = Array.from(totals.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const max = Math.max(...rows.map((r) => r[1]), 1);

  return (
    <div className="bg-panel border border-mist rounded-2xl p-6 shadow-card">
      <p className="text-xs tracking-[0.2em] text-gold font-mono uppercase mb-4">Where it's going</p>
      {rows.length === 0 && <p className="text-muted text-sm">No expenses logged yet.</p>}
      <div className="space-y-3">
        {rows.map(([category, amount], i) => (
          <div key={category}>
            <div className="flex justify-between text-xs mb-1">
              <span className="capitalize text-muted">{category}</span>
              <span className="font-mono">₹{amount.toLocaleString()}</span>
            </div>
            <div className="h-2 rounded-full bg-panel2 overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${(amount / max) * 100}%`, backgroundColor: BAR_COLORS[i % BAR_COLORS.length] }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
