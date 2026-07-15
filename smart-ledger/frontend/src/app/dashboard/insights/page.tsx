import TimeMachine from '@/components/TimeMachine';
import ExpenseAdvisor from '@/components/ExpenseAdvisor';

export default function InsightsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Insights</h1>
        <p className="text-muted text-sm mt-1">
          Travel through your balance history, and simulate how future bills or income would play out.
        </p>
      </div>
      <TimeMachine />
      <ExpenseAdvisor />
    </div>
  );
}