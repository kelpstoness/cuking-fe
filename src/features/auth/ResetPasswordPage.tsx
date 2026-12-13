import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { api, isMockMode } from '@/lib/api';
import { AuthCard, MockNote } from '@/features/auth/AuthCard';
import { ResendCode } from '@/features/auth/ResendCode';
import { Button } from '@/components/ui/Button';
import { FormError, Input } from '@/components/ui/Field';
import { OtpInput } from '@/components/ui/OtpInput';
import { useToast } from '@/components/ui/Toast';
import { MOCK_OTP } from '@/mocks/mockApi';
import { usePageMeta } from '@/lib/usePageMeta';

export function ResetPasswordPage() {
  usePageMeta('Kata sandi baru, Bilik Kucing', undefined, { index: false });

  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const email = params.get('email');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!email) return <Navigate to="/lupa-password" replace />;

  const mismatch = confirm.length > 0 && confirm !== password;
  const ready = otp.length === 6 && password.length >= 6 && confirm === password;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.auth.resetPassword(email, otp, password);
      toast.show('Kata sandi diganti. Silakan masuk.');
      navigate('/masuk', { replace: true });
    } catch {
      setError('Kodenya salah atau sudah kedaluwarsa.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard
      cat="dusty"
      title="Buat kata sandi baru"
      description={
        <>
          Kalau <strong className="font-semibold break-all text-ink">{email}</strong> terdaftar,
          kode 6 digit sudah dikirim ke sana. Berlaku 10 menit.
        </>
      }
    >
      <form onSubmit={(event) => void submit(event)} className="mt-6 grid gap-5" noValidate>
        <div>
          <label htmlFor="otp" className="mb-2 block text-sm font-semibold">
            Kode verifikasi
          </label>
          <OtpInput id="otp" value={otp} onChange={setOtp} invalid={Boolean(error)} />
        </div>
        <Input
          label="Kata sandi baru"
          type="password"
          autoComplete="new-password"
          hint="Minimal 6 karakter."
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <Input
          label="Ulangi kata sandi"
          type="password"
          autoComplete="new-password"
          error={mismatch ? 'Belum sama dengan kata sandi baru.' : undefined}
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
        />
        <FormError>{error}</FormError>
        <Button type="submit" size="lg" busy={busy} disabled={!ready}>
          Simpan kata sandi
        </Button>
      </form>
      <ResendCode onResend={() => api.auth.forgotPassword(email)} />
      {isMockMode ? (
        <MockNote>Mode data contoh tidak mengirim email. Kodenya {MOCK_OTP}.</MockNote>
      ) : null}
    </AuthCard>
  );
}
