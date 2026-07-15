'use client';

import { useEffect } from 'react';
import { Transaction } from '@/lib/api';

export default function TransactionViewModal({
  transaction,
  onClose,
}: {
  transaction: Transaction | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!transaction) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [transaction, onClose]);

  if (!transaction) return null;
  const tx = transaction;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-night/70 backdrop-blur-sm" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className="relative bg-panel border border-mist rounded-2xl shadow-card w-full max-w-sm p-6 animate-modalIn"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-lg font-bold">Transaction details</h3>
          <button onClick={onClose} className="text-muted hover:text-ink transition text-lg leading-none" aria-label="Close">
            ×
          </button>
        </div>

        <div className="flex items-center gap-3 mb-5">
          <span className="text-3xl leading-none">{tx.mood}</span>
          <div>
            <p className={`font-mono text-xl font-semibold ${tx.type === 'income' ? 'text-teal' : 'text-rose'}`}>
              {tx.type === 'income' ? '+' : '-'}₹{tx.amount.toLocaleString()}
            </p>
            <p className="text-xs text-muted capitalize">{tx.type}</p>
          </div>
        </div>

        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Category</dt>
            <dd className="capitalize font-medium text-right">{tx.category}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Date</dt>
            <dd className="text-right">
              {new Date(tx.date).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted shrink-0">Note</dt>
            <dd className="text-right break-words">{tx.note || '—'}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted shrink-0">Added on</dt>
            <dd className="text-right">{new Date(tx.createdAt).toLocaleString()}</dd>
          </div>
        </dl>

        <button
          onClick={onClose}
          className="w-full mt-6 rounded-lg border border-mist px-4 py-2 text-sm text-muted hover:text-ink transition"
        >
          Close
        </button>
      </div>
    </div>
  );
}