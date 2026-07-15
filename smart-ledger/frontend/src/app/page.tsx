'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import ThemeToggle from '@/components/ThemeToggle';

const FEATURES = [
  { icon: '💳', title: 'Track everything', desc: 'Log income and expenses in seconds, tagged by category, with notes and receipts.' },
  { icon: '🎯', title: 'Set real budgets', desc: 'Monthly limits per category, with a live progress bar and an over-budget warning.' },
  { icon: '🕰️', title: 'See your future', desc: 'Scrub through your balance history and simulate an upcoming bill, raise, or move.' },
];

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) router.replace('/dashboard');
  }, [loading, user, router]);

  if (loading || user) {
    return (
      <main className="min-h-screen bg-dusk flex items-center justify-center">
        <p className="text-muted font-mono text-sm animate-pulseGlow">Loading…</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-dusk">
      <header className="flex items-center justify-between max-w-6xl mx-auto px-6 py-6">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-gold animate-pulseGlow" />
          <span className="font-display font-bold tracking-tight text-lg">Smart Ledger</span>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link href="/login" className="text-sm text-muted hover:text-ink transition">
            Sign in
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-gold text-night text-sm font-semibold px-4 py-2 hover:brightness-110 transition"
          >
            Get started
          </Link>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-6 pt-16 pb-20 text-center">
        <p className="text-gold text-xs tracking-[0.2em] font-mono uppercase mb-4">Free. Private. Yours.</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold max-w-3xl mx-auto leading-tight">
          Know exactly where your money goes, every single month.
        </h1>
        <p className="text-muted mt-6 max-w-xl mx-auto text-base">
          Track income and expenses, set budgets that actually stick, and see your balance before
          it surprises you — no fees, no ads, no data sold.
        </p>
       
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-24 grid grid-cols-1 sm:grid-cols-3 gap-6">
        {FEATURES.map((f) => (
          <div key={f.title} className="bg-panel border border-mist rounded-2xl p-6 shadow-card">
            <div className="text-2xl mb-3">{f.icon}</div>
            <h3 className="font-display font-bold mb-1">{f.title}</h3>
            <p className="text-muted text-sm">{f.desc}</p>
          </div>
        ))}
      </section>

      <footer className="max-w-6xl mx-auto px-6 pb-10 text-center text-xs text-muted">
        Smart Ledger — a free, open-source personal finance tracker.
      </footer>
    </main>
  );
}