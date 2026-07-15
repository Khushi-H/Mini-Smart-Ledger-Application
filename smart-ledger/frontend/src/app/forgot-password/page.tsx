'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import AuthShell from '@/components/AuthShell';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.forgotPassword(email);
      router.push(`/reset-password?email=${encodeURIComponent(email)}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Forgot password"
      title="Reset your password"
      subtitle="Enter your account email and we'll send a 6-digit reset code."
    >
      <form onSubmit={onSubmit} className="space-y-4">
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
        {error && <p className="text-rose text-sm">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-gold text-night font-semibold py-2.5 hover:brightness-110 transition disabled:opacity-60"
        >
          {submitting ? 'Sending…' : 'Send reset code'}
        </button>
      </form>
      <p className="text-sm text-muted mt-6 text-center">
        Remembered it?{' '}
        <Link href="/login" className="text-gold hover:underline">
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}