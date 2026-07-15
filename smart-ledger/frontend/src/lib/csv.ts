import { Transaction } from './api';

// Client-side only — builds a CSV blob from the given transactions and
// triggers a browser download. No backend endpoint needed.
export function exportTransactionsToCSV(transactions: Transaction[]) {
  if (typeof window === 'undefined' || transactions.length === 0) return;

  const header = ['Date', 'Type', 'Category', 'Amount', 'Note'];
  const rows = transactions.map((t) => [
    t.date,
    t.type,
    t.category,
    t.amount.toString(),
    (t.note || '').replace(/"/g, '""'),
  ]);

  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${cell}"`).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `smart-ledger-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
