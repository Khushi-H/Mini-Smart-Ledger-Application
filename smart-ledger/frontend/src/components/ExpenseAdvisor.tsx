'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { api, ApiError, AdvisorResponse, AdvisorVerdict } from '@/lib/api';

const VERDICT_STYLE: Record<AdvisorVerdict, string> = {
  'Go for it!': 'bg-teal/15 text-teal border-teal/40',
  'Wait a bit': 'bg-gold/15 text-gold border-gold/40',
  'Strictly avoid': 'bg-rose/15 text-rose border-rose/40',
};

const VERDICT_ICON: Record<AdvisorVerdict, string> = {
  'Go for it!': '✅',
  'Wait a bit': '🤔',
  'Strictly avoid': '🚫',
};

export default function ExpenseAdvisor() {
  const { token } = useAuth();
  const [itemName, setItemName] = useState('');
  const [price, setPrice] = useState('');
  const [result, setResult] = useState<AdvisorResponse | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !itemName.trim() || !price) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await api.askAdvisor(token, itemName.trim(), Number(price));
      setResult(res);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not reach the AI advisor right now. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-panel border border-mist rounded-2xl p-6 shadow-card">
      <p className="text-xs tracking-[0.2em] text-gold font-mono uppercase mb-1">Ask AI</p>
      <h3 className="font-display text-lg font-bold mb-1">Can I afford this right now?</h3>
      <p className="text-muted text-sm mb-4">
        Tell it what you&apos;re thinking of buying - it&apos;ll weigh it against your real balance, this
        month&apos;s spending, and your budgets.
      </p>

      <form onSubmit={onSubmit} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3">
          <input
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder="Item name (e.g. New phone)"
            required
            className="w-full rounded-lg bg-panel2 border border-mist px-3 py-2 text-sm focus-ring outline-none"
          />
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Price (₹)"
            required
            className="w-full sm:w-32 rounded-lg bg-panel2 border border-mist px-3 py-2 text-sm focus-ring outline-none font-mono"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto rounded-lg bg-storm text-white font-semibold px-5 py-2.5 text-sm hover:brightness-110 transition disabled:opacity-60"
        >
          {loading ? 'Thinking…' : '✨ Check with AI'}
        </button>
      </form>

      {error && <p className="text-rose text-sm mt-4">{error}</p>}

      {result && (
        <div className={`mt-4 rounded-xl border p-4 ${VERDICT_STYLE[result.verdict]}`}>
          <p className="font-display font-bold mb-1">
            {VERDICT_ICON[result.verdict]} {result.verdict}
          </p>
          <p className="text-sm text-ink/90">{result.message}</p>
        </div>
      )}
    </div>
  );
}