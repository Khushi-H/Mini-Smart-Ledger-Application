'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ToastProvider';
import { api, Budget } from '@/lib/api';
import ConfirmModal from '@/components/ConfirmModal';

const CATEGORIES = [
  'food', 'groceries', 'rent', 'travel', 'entertainment',
  'shopping', 'health', 'utilities', 'other',
];

export default function BudgetsPanel() {
  const { token } = useAuth();
  const { showToast } = useToast();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [category, setCategory] = useState('food');
  const [limit, setLimit] = useState('');
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Budget | null>(null);

  const refresh = useCallback(() => {
    if (!token) return;
    api.getBudgets(token).then((b) => {
      setBudgets(b);
      setLoaded(true);
    });
  }, [token]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const monthlyLimit = Number(limit);
    if (!monthlyLimit || monthlyLimit <= 0) {
      showToast('Enter a valid monthly limit greater than 0.', 'error');
      return;
    }
    setSaving(true);
    try {
      await api.upsertBudget(token, category, monthlyLimit);
      setLimit('');
      refresh();
      showToast(`Budget saved for "${category}".`, 'success');
    } catch {
      showToast('Could not save that budget. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!token || !pendingDelete) return;
    try {
      await api.deleteBudget(token, pendingDelete.id);
      refresh();
      showToast('Budget removed.', 'success');
    } catch {
      showToast('Could not remove that budget.', 'error');
    } finally {
      setPendingDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} className="bg-panel border border-mist rounded-2xl p-6 shadow-card">
        <p className="text-xs tracking-[0.2em] text-gold font-mono uppercase mb-4">Set a monthly budget</p>
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg bg-panel2 border border-mist px-3 py-2 text-sm focus-ring outline-none capitalize"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="number"
            step="0.01"
            min="0"
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            placeholder="Monthly limit (₹)"
            className="rounded-lg bg-panel2 border border-mist px-3 py-2 text-sm focus-ring outline-none font-mono"
          />
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-gold text-night font-semibold px-5 py-2 text-sm hover:brightness-110 transition disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save budget'}
          </button>
        </div>
        <p className="text-xs text-muted mt-2">
          Setting a budget for a category you already have replaces its old limit.
        </p>
      </form>

      <div className="bg-panel border border-mist rounded-2xl p-6 shadow-card">
        <p className="text-xs tracking-[0.2em] text-gold font-mono uppercase mb-4">This month&apos;s budgets</p>
        {loaded && budgets.length === 0 && (
          <p className="text-muted text-sm">No budgets set yet. Add one above to start tracking limits.</p>
        )}
        <div className="space-y-4">
          {budgets.map((b) => {
            const pct = b.monthlyLimit > 0 ? Math.min((b.spent / b.monthlyLimit) * 100, 100) : 0;
            const over = b.spent > b.monthlyLimit;
            return (
              <div key={b.id}>
                <div className="flex justify-between items-center text-sm mb-1 gap-3">
                  <span className="capitalize font-medium truncate">{b.category}</span>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`font-mono text-xs ${over ? 'text-rose' : 'text-muted'}`}>
                      ₹{b.spent.toLocaleString()} / ₹{b.monthlyLimit.toLocaleString()}
                    </span>
                    <button
                      onClick={() => setPendingDelete(b)}
                      className="text-muted hover:text-rose text-xs transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-panel2 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${over ? 'bg-rose' : 'bg-teal'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                {over && (
                  <p className="text-rose text-xs mt-1">
                    Over budget by ₹{(b.spent - b.monthlyLimit).toLocaleString()} this month
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <ConfirmModal
        open={!!pendingDelete}
        title="Delete this budget?"
        message={`This will remove the monthly limit for "${pendingDelete?.category}". You can add it again anytime.`}
        confirmLabel="Delete"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
