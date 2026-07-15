import { ReactNode } from 'react';

export default function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-dusk flex">
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 border-r border-mist relative overflow-hidden">
        <div className="relative z-10">
          <div className="text-sm tracking-[0.2em] text-gold font-mono">SMART LEDGER</div>
          <h1 className="font-display text-4xl font-bold mt-6 max-w-md leading-tight">
            Know exactly where your money goes.
          </h1>
          <p className="text-muted mt-4 max-w-sm">
            Track income and expenses, set budgets that actually stick, and see your balance
            before it surprises you.
          </p>
        </div>
        <div className="relative z-10 flex items-center gap-6 text-muted text-sm font-mono">
          <div>
            <p className="text-2xl text-ink font-display font-bold">₹0</p>
            <p>fees, ever</p>
          </div>
          <div className="w-px h-10 bg-mist" />
          <div>
            <p className="text-2xl text-ink font-display font-bold">100%</p>
            <p>private &amp; yours</p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <p className="text-gold text-xs tracking-[0.2em] font-mono uppercase mb-2">{eyebrow}</p>
          <h2 className="font-display text-2xl font-bold mb-2">{title}</h2>
          <p className="text-muted text-sm mb-8">{subtitle}</p>
          <div className="bg-panel border border-mist rounded-2xl p-6 shadow-card">{children}</div>
        </div>
      </div>
    </main>
  );
}
