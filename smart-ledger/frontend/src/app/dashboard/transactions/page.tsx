'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { api, Transaction } from '@/lib/api';
import { exportTransactionsToCSV } from '@/lib/csv';
import TransactionForm from '@/components/TransactionForm';
import TransactionList from '@/components/TransactionList';

export default function TransactionsPage() {
  const { token } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const refresh = useCallback(() => {
    if (!token) return;
    api.getTransactions(token).then((tx) => {
      setTransactions(tx);
      setLoaded(true);
    });
  }, [token]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Transactions</h1>
          <p className="text-muted text-sm mt-1">All your income and expenses in one place.</p>
        </div>
        <button
          onClick={() => exportTransactionsToCSV(transactions)}
          disabled={transactions.length === 0}
          className="rounded-lg border border-mist px-4 py-2 text-sm text-muted hover:text-ink transition disabled:opacity-40"
        >
          ⬇ Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.3fr] gap-6">
        <TransactionForm
          onCreated={refresh}
          editingTransaction={editingTransaction}
          onEditComplete={() => setEditingTransaction(null)}
        />
        <div>
          {loaded && (
            <TransactionList
              transactions={transactions}
              onChanged={refresh}
              onEdit={setEditingTransaction}
              editingId={editingTransaction?.id || null}
            />
          )}
        </div>
      </div>
    </div>
  );
}