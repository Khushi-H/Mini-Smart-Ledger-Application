'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { DateAnchorProvider } from '@/hooks/useDateAnchor';
import Sidebar from '@/components/Sidebar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <main className="min-h-screen bg-dusk flex items-center justify-center">
        <p className="text-muted font-mono text-sm animate-pulseGlow">Loading…</p>
      </main>
    );
  }

  return (
    <DateAnchorProvider>
      <div className="min-h-screen bg-dusk lg:flex">
        <Sidebar userName={user.name.split(' ')[0]} />
        <div className="flex-1 min-w-0">
          <div className="max-w-5xl mx-auto px-6 py-8">{children}</div>
        </div>
      </div>
    </DateAnchorProvider>
  );
}