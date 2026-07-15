'use client';

import { useState } from 'react';
import { Transaction } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/lib/api';
import { useToast } from '@/components/ToastProvider';
import ConfirmModal from '@/components/ConfirmModal';
import TransactionViewModal from '@/components/TransactionViewModal';

export default function TransactionList({
  transactions,
  onChanged,
  onEdit,
  editingId,
}: {
  transactions: Transaction[];
  onChanged: () => void;
  onEdit?: (tx: Transaction) => void;
  editingId?: string | null;
}) {
  const { token } = useAuth();
  const { showToast } = useToast();
  const [pending, setPending] = useState<Transaction | null>(null);
  const [viewing, setViewing] = useState<Transaction | null>(null);

  const confirmRemove = async () => {
    if (!token || !pending) return;
    try {
      await api.deleteTransaction(token, pending.id);
      onChanged();
      showToast('Transaction deleted.', 'success');
    } catch {
      showToast('Could not delete that transaction. Please try again.', 'error');
    } finally {
      setPending(null);
    }
  };

  if (transactions.length === 0) {
    return (
      <div className="bg-panel border border-mist rounded-2xl p-8 text-center">
        <p className="text-muted text-sm">No transactions yet. Add your first one to get started.</p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-panel border border-mist rounded-2xl overflow-hidden shadow-card">
        <div className="max-h-[420px] overflow-y-auto divide-y divide-mist">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              className={`flex items-center gap-3 px-5 py-3.5 hover:bg-panel2/60 transition group ${
                editingId === tx.id ? 'bg-panel2/60' : ''
              }`}
            >
              <button
                onClick={() => setViewing(tx)}
                className="flex items-center gap-3 flex-1 min-w-0 text-left"
                aria-label="View transaction details"
              >
                <span className="text-xl leading-none">{tx.mood}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium capitalize truncate">{tx.category}</p>
                  <p className="text-xs text-muted truncate">
                    {tx.note || '—'} · {new Date(tx.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </p>
                </div>
              </button>
              <span className={`font-mono text-sm font-semibold ${tx.type === 'income' ? 'text-teal' : 'text-rose'}`}>
                {tx.type === 'income' ? '+' : '-'}₹{tx.amount.toLocaleString()}
              </span>
              <div className="flex items-center gap-2 ml-2 opacity-0 group-hover:opacity-100 transition">
                <button
                  onClick={() => setViewing(tx)}
                  className="text-muted hover:text-storm text-xs transition"
                  aria-label="View transaction"
                >
                  View
                </button>
                {onEdit && (
                  <button
                    onClick={() => onEdit(tx)}
                    className="text-muted hover:text-gold text-xs transition"
                    aria-label="Update transaction"
                  >
                    Update
                  </button>
                )}
                <button
                  onClick={() => setPending(tx)}
                  className="text-muted hover:text-rose text-xs transition"
                  aria-label="Delete transaction"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <TransactionViewModal transaction={viewing} onClose={() => setViewing(null)} />

      <ConfirmModal
        open={!!pending}
        title="Delete transaction?"
        message={
          pending
            ? `This will permanently remove "${pending.category}" (₹${pending.amount.toLocaleString()}). This can't be undone.`
            : ''
        }
        confirmLabel="Delete"
        danger
        onConfirm={confirmRemove}
        onCancel={() => setPending(null)}
      />
    </>
  );
}