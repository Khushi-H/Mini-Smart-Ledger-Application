'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { ApiError } from '@/lib/api';
import AuthShell from '@/components/AuthShell';
import PasswordInput from '@/components/PasswordInput';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { email: registeredEmail } = await register(email, password, name);
      router.push(`/verify-otp?email=${encodeURIComponent(registeredEmail)}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Get started"
      title="Set up your ledger"
      subtitle="Track income and expenses, set budgets, and always know where you stand."
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-muted mb-1.5" htmlFor="name">Name</label>
          <input
            id="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl bg-panel2 border border-mist px-4 py-2.5 text-ink placeholder:text-muted/60 focus-ring outline-none"
            placeholder="Ada Lovelace"
          />
        </div>
        <div>
          <label className="block text-sm text-muted mb-1.5" htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl bg-panel2 border border-mist px-4 py-2.5 text-ink placeholder:text-muted/60 focus-ring outline-none"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label className="block text-sm text-muted mb-1.5" htmlFor="password">Password</label>
          <PasswordInput
            id="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
          />
        </div>
        {error && <p className="text-rose text-sm">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-gold text-night font-semibold py-2.5 hover:brightness-110 transition disabled:opacity-60"
        >
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="text-sm text-muted mt-6 text-center">
        Already have an account?{' '}
        <Link href="/login" className="text-gold hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}