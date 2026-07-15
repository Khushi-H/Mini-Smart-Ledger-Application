import BudgetsPanel from '@/components/BudgetsPanel';

export default function BudgetsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Budgets</h1>
        <p className="text-muted text-sm mt-1">
          Set a monthly limit per category and see exactly how close you are to it.
        </p>
      </div>
      <BudgetsPanel />
    </div>
  );
}
