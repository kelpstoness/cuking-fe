import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { api, isMockMode } from '@/lib/api';
import { AuthCard, MockNote } from '@/features/auth/AuthCard';
import { ResendCode } from '@/features/auth/ResendCode';
import { authLink } from '@/features/auth/styles';
import { Button } from '@/components/ui/Button';
import { FormError } from '@/components/ui/Field';
import { OtpInput } from '@/components/ui/OtpInput';
import { useToast } from '@/components/ui/Toast';
import { MOCK_OTP } from '@/mocks/mockApi';
import { usePageMeta } from '@/lib/usePageMeta';

export function VerifyEmailPage() {
  usePageMeta('Verifikasi email, Bilik Kucing', undefined, { index: false });

  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const email = params.get('email');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!email) return <Navigate to="/daftar" replace />;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.auth.verifyEmail(email, otp);
      toast.show('Email terverifikasi. Silakan masuk.');
      const next = params.get('lanjut');
      navigate(next ? `/masuk?lanjut=${encodeURIComponent(next)}` : '/masuk', { replace: true });
    } catch {
      setError('Kodenya salah atau sudah kedaluwarsa.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard
      cat="face"
      title="Cek emailmu"
      description={
        <>
          Masukkan kode 6 digit yang dikirim ke{' '}
          <strong className="font-semibold break-all text-ink">{email}</strong>. Berlaku 10 menit.
        </>
      }
    >
      <form onSubmit={(event) => void submit(event)} className="mt-6 grid gap-5">
        <div>
          <label htmlFor="otp" className="mb-2 block text-sm font-semibold">
            Kode verifikasi
          </label>
          <OtpInput id="otp" value={otp} onChange={setOtp} invalid={Boolean(error)} />
        </div>
        <FormError>{error}</FormError>
        <Button type="submit" size="lg" busy={busy} disabled={otp.length < 6}>
          Verifikasi email
        </Button>
      </form>
      <ResendCode onResend={() => api.auth.resendVerification(email)} />
      <p className="mt-2 text-[15px] text-body">
        Salah email?{' '}
        <Link to="/daftar" className={authLink}>
          Daftar ulang
        </Link>
      </p>
      {isMockMode ? (
        <MockNote>Mode data contoh tidak mengirim email. Kodenya {MOCK_OTP}.</MockNote>
      ) : null}
    </AuthCard>
  );
}
