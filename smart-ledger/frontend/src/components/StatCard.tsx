export default function StatCard({
  label,
  value,
  accent = 'ink',
}: {
  label: string;
  value: string;
  accent?: 'ink' | 'teal' | 'rose' | 'gold';
}) {
  const colorMap: Record<string, string> = {
    ink: 'text-ink',
    teal: 'text-teal',
    rose: 'text-rose',
    gold: 'text-gold',
  };
  return (
    <div className="bg-panel border border-mist rounded-2xl p-5 shadow-card">
      <p className="text-xs text-muted uppercase tracking-wide mb-2">{label}</p>
      <p className={`font-mono text-2xl font-semibold ${colorMap[accent]}`}>{value}</p>
    </div>
  );
}
