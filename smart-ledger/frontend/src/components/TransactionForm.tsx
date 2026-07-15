'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { api, Transaction, ScannedReceipt } from '@/lib/api';
import { useToast } from '@/components/ToastProvider';
import ReceiptScanner from '@/components/ReceiptScanner';

const CATEGORIES = [
  'food', 'groceries', 'rent', 'travel', 'entertainment',
  'shopping', 'health', 'salary', 'freelance', 'investment', 'gift', 'utilities', 'other',
];

const emptyDraft = () => ({
  amount: '',
  type: 'expense' as 'income' | 'expense',
  category: 'food',
  note: '',
  date: new Date().toISOString().slice(0, 10),
});

export default function TransactionForm({
  onCreated,
  editingTransaction,
  onEditComplete,
}: {
  onCreated: () => void;
  // Pass the transaction currently being edited (e.g. from TransactionList's
  // "Edit" button) to switch this form into edit/update mode. Omit for a
  // plain add-only form.
  editingTransaction?: Transaction | null;
  onEditComplete?: () => void;
}) {
  const { token } = useAuth();
  const { showToast } = useToast();
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [category, setCategory] = useState('food');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [submitting, setSubmitting] = useState(false);

  const isEditing = !!editingTransaction;

  // Prefill the form whenever a transaction is handed to us for editing.
  useEffect(() => {
    if (editingTransaction) {
      setAmount(String(editingTransaction.amount));
      setType(editingTransaction.type);
      setCategory(editingTransaction.category);
      setNote(editingTransaction.note || '');
      setDate(editingTransaction.date.slice(0, 10));
    } else {
      const d = emptyDraft();
      setAmount(d.amount);
      setType(d.type);
      setCategory(d.category);
      setNote(d.note);
      setDate(d.date);
    }
  }, [editingTransaction]);

  const resetForm = () => {
    const d = emptyDraft();
    setAmount(d.amount);
    setNote(d.note);
  };

  const cancelEdit = () => {
    resetForm();
    onEditComplete?.();
  };

  // Feature 2: Smart OCR Receipt Scanner hands back whatever it could read
  // off the photo; we only overwrite fields it actually found something
  // for, so a partially-readable receipt doesn't blank out the rest of
  // the form.
  const RECEIPT_CATEGORY_MAP: Record<string, string> = {
    others: 'other',
  };
  const onReceiptScanned = (scanned: ScannedReceipt) => {
    if (scanned.amount !== null) setAmount(String(scanned.amount));
    if (scanned.date) setDate(scanned.date);
    if (scanned.note) setNote(scanned.note);
    if (scanned.category) {
      const mapped = RECEIPT_CATEGORY_MAP[scanned.category] || scanned.category;
      if (CATEGORIES.includes(mapped)) {
        setCategory(mapped);
        setType(mapped === 'salary' ? 'income' : 'expense');
      }
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSubmitting(true);
    try {
      if (isEditing && editingTransaction) {
        await api.updateTransaction(token, editingTransaction.id, {
          amount: Number(amount),
          type,
          category,
          note: note || undefined,
          date,
        });
        onEditComplete?.();
        onCreated();
        showToast('Transaction updated.', 'success');
      } else {
        await api.createTransaction(token, {
          amount: Number(amount),
          type,
          category,
          note: note || undefined,
          date,
        } as never);
        resetForm();
        onCreated();
        showToast('Transaction added.', 'success');
      }
    } catch {
      showToast('Could not save that transaction. Check the amount and try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="bg-panel border border-mist rounded-2xl p-6 shadow-card">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs tracking-[0.2em] text-gold font-mono uppercase">
          {isEditing ? 'Update transaction' : 'Add transaction'}
        </p>
        {isEditing && (
          <button
            type="button"
            onClick={cancelEdit}
            className="text-xs text-muted hover:text-ink transition"
          >
            Cancel
          </button>
        )}
      </div>

      {!isEditing && <ReceiptScanner onScanned={onReceiptScanned} />}

      <div className="flex gap-2 mb-4">
        <button
          type="button"
          onClick={() => setType('expense')}
          className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${type === 'expense' ? 'bg-rose/20 text-rose border border-rose/40' : 'bg-panel2 text-muted border border-mist'}`}
        >
          Expense
        </button>
        <button
          type="button"
          onClick={() => setType('income')}
          className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${type === 'income' ? 'bg-teal/20 text-teal border border-teal/40' : 'bg-panel2 text-muted border border-mist'}`}
        >
          Income
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <label className="block text-xs text-muted mb-1">Amount (₹)</label>
          <input
            type="number"
            step="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-lg bg-panel2 border border-mist px-3 py-2 text-sm focus-ring outline-none font-mono"
            placeholder="0.00"
          />
        </div>
        <div>
          <label className="block text-xs text-muted mb-1">Date</label>
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-lg bg-panel2 border border-mist px-3 py-2 text-sm focus-ring outline-none font-mono"
          />
        </div>
      </div>

      <div className="mb-3">
        <label className="block text-xs text-muted mb-1">Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-lg bg-panel2 border border-mist px-3 py-2 text-sm focus-ring outline-none capitalize"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="mb-4">
        <label className="block text-xs text-muted mb-1">Note (optional)</label>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full rounded-lg bg-panel2 border border-mist px-3 py-2 text-sm focus-ring outline-none"
          placeholder="What was this for?"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-gold text-night font-semibold py-2.5 hover:brightness-110 transition disabled:opacity-60"
      >
        {submitting ? 'Saving…' : isEditing ? 'Update transaction' : 'Save transaction'}
      </button>
    </form>
  );
}