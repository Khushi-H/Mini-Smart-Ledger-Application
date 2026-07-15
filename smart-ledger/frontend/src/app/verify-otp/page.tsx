'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { api, ApiError } from '@/lib/api';
import { useToast } from '@/components/ToastProvider';
import AuthShell from '@/components/AuthShell';

const OTP_SECONDS = 2 * 60;

function VerifyOtpForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { completeAuth } = useAuth();
  const { showToast } = useToast();
  const email = params.get('email') || '';

  const [digits, setDigits] = useState<string[]>(Array(6).fill(''));
  const [secondsLeft, setSecondsLeft] = useState(OTP_SECONDS);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [secondsLeft]);

  useEffect(() => {
    if (!email) router.replace('/register');
  }, [email, router]);

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  const handleChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    if (clean && index < 5) inputsRef.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    setDigits(Array.from({ length: 6 }, (_, i) => pasted[i] || ''));
    inputsRef.current[Math.min(pasted.length, 5)]?.focus();
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join('');
    if (code.length !== 6) {
      setError('Enter all 6 digits.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await api.verifyOtp(email, code);
      completeAuth(res.accessToken, res.user);
      showToast('Email verified — welcome to Smart Ledger!', 'success');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not verify that code.');
    } finally {
      setSubmitting(false);
    }
  };

  const onResend = async () => {
    setResending(true);
    try {
      await api.resendOtp(email);
      setDigits(Array(6).fill(''));
      setSecondsLeft(OTP_SECONDS);
      inputsRef.current[0]?.focus();
      showToast('A new code has been sent.', 'success');
    } catch {
      showToast('Could not resend the code. Try again shortly.', 'error');
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Verify your email"
      title="Enter the 6-digit code"
      subtitle={email ? `We sent a verification code for ${email}.` : 'Enter the verification code sent to your email.'}
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <div className="flex gap-2 justify-between" onPaste={handlePaste}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => { inputsRef.current[i] = el; }}
              inputMode="numeric"
              maxLength={1}
              value={d}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              className="w-11 h-13 sm:w-12 sm:h-14 text-center text-lg font-mono rounded-xl bg-panel2 border border-mist focus-ring outline-none"
            />
          ))}
        </div>

        <p className="text-sm text-muted text-center">
          {secondsLeft > 0 ? (
            <>Code expires in <span className="text-gold font-mono">{minutes}:{seconds}</span></>
          ) : (
            <span className="text-rose">Your code has expired — request a new one below.</span>
          )}
        </p>

        {error && <p className="text-rose text-sm text-center">{error}</p>}

        <button
          type="submit"
          disabled={submitting || secondsLeft <= 0}
          className="w-full rounded-xl bg-gold text-night font-semibold py-2.5 hover:brightness-110 transition disabled:opacity-60"
        >
          {submitting ? 'Verifying…' : 'Verify email'}
        </button>

        <button
          type="button"
          onClick={onResend}
          disabled={resending || secondsLeft > 0}
          className="w-full rounded-xl border border-mist py-2.5 text-sm text-muted hover:text-ink transition disabled:opacity-40"
        >
          {resending ? 'Sending…' : 'Resend code'}
        </button>
      </form>
    </AuthShell>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={null}>
      <VerifyOtpForm />
    </Suspense>
  );
}