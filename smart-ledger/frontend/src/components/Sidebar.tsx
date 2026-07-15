'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import ConfirmModal from './ConfirmModal';
import ThemeToggle from './ThemeToggle';

const NAV = [
  { href: '/dashboard', label: 'Overview', icon: '📊' },
  { href: '/dashboard/transactions', label: 'Transactions', icon: '💳' },
  { href: '/dashboard/budgets', label: 'Budgets', icon: '🎯' },
  { href: '/dashboard/insights', label: 'Insights', icon: '🕰️' },
  { href: '/dashboard/settings', label: 'Settings', icon: '⚙️' },
];

export default function Sidebar({ userName }: { userName: string }) {
  const pathname = usePathname();
  const { logout } = useAuth();
  const [confirmingLogout, setConfirmingLogout] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <div className="lg:hidden flex items-center justify-between border-b border-mist px-4 py-3 sticky top-0 bg-dusk z-40">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-gold animate-pulseGlow" />
          <span className="font-display font-bold tracking-tight">Smart Ledger</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="text-muted border border-mist rounded-lg px-3 py-1.5 text-sm"
          >
            {mobileOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>

      <aside
        className={`${mobileOpen ? 'flex' : 'hidden'} lg:flex flex-col w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-mist bg-panel/40 lg:min-h-screen lg:sticky lg:top-0`}
      >
        <div className="hidden lg:flex items-center justify-between gap-2 px-6 py-6">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-gold animate-pulseGlow" />
            <span className="font-display font-bold tracking-tight text-lg">Smart Ledger</span>
          </div>
          <ThemeToggle />
        </div>

        <nav className="flex-1 px-3 py-2 lg:py-0 space-y-1">
          {NAV.map((item) => {
            const active =
              item.href === '/dashboard' ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                  active ? 'bg-gold/15 text-gold font-medium' : 'text-muted hover:text-ink hover:bg-panel2'
                }`}
              >
                <span aria-hidden>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-mist mt-auto">
          <p className="px-3 text-xs text-muted mb-2 truncate">Signed in as {userName}</p>
          <button
            onClick={() => setConfirmingLogout(true)}
            className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted hover:text-rose hover:bg-rose/10 transition"
          >
            <span aria-hidden>🚪</span>
            Sign out
          </button>
        </div>
      </aside>

      <ConfirmModal
        open={confirmingLogout}
        title="Sign out?"
        message="You'll need to sign back in to see your transactions, budgets, and insights."
        confirmLabel="Sign out"
        danger
        onConfirm={() => {
          setConfirmingLogout(false);
          logout();
        }}
        onCancel={() => setConfirmingLogout(false)}
      />
    </>
  );
}