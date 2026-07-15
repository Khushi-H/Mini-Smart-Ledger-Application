'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { useToast } from '@/components/ToastProvider';
import AuthShell from '@/components/AuthShell';
import PasswordInput from '@/components/PasswordInput';

function ResetPasswordForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { showToast } = useToast();
  const email = params.get('email') || '';

  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }
    setSubmitting(true);
    try {
      await api.resetPassword(email, code, newPassword);
      showToast('Password reset. Please sign in with your new password.', 'success');
      router.push('/login');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Reset password"
      title="Choose a new password"
      subtitle={email ? `Enter the 6-digit code sent for ${email} and your new password.` : 'Enter your reset code and new password.'}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-muted mb-1.5" htmlFor="code">Reset code</label>
          <input
            id="code"
            required
            maxLength={6}
            inputMode="numeric"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            className="w-full rounded-xl bg-panel2 border border-mist px-4 py-2.5 text-ink placeholder:text-muted/60 focus-ring outline-none font-mono tracking-widest text-center"
            placeholder="123456"
          />
        </div>
        <div>
          <label className="block text-sm text-muted mb-1.5" htmlFor="newPassword">New password</label>
          <PasswordInput
            id="newPassword"
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="At least 6 characters"
          />
        </div>
        <div>
          <label className="block text-sm text-muted mb-1.5" htmlFor="confirmPassword">Confirm password</label>
          <PasswordInput
            id="confirmPassword"
            required
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat your new password"
          />
        </div>
        {error && <p className="text-rose text-sm">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-gold text-night font-semibold py-2.5 hover:brightness-110 transition disabled:opacity-60"
        >
          {submitting ? 'Resetting…' : 'Reset password'}
        </button>
      </form>
      <p className="text-sm text-muted mt-6 text-center">
        <Link href="/forgot-password" className="text-gold hover:underline">
          Didn&apos;t get a code? Request another
        </Link>
      </p>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}