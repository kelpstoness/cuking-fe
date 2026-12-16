import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { ApiError } from '@/types/api';
import { errorCode } from '@/lib/api/errorCodes';
import { AuthCard } from '@/features/auth/AuthCard';
import { authLink } from '@/features/auth/styles';
import { Button } from '@/components/ui/Button';
import { FormError, Input } from '@/components/ui/Field';
import { usePageMeta } from '@/lib/usePageMeta';

export function ForgotPasswordPage() {
  usePageMeta('Lupa kata sandi, Bilik Kucing', undefined, { index: false });

  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Format email belum benar.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.auth.forgotPassword(email);
      navigate(`/reset-password?email=${encodeURIComponent(email)}`);
    } catch (cause) {
      const status = cause instanceof ApiError ? cause.status : 0;
      // Backend lama tidak mengirim kode; 400 di endpoint ini hanya untuk akun Google.
      if (errorCode(cause) === 'GOOGLE_ONLY_ACCOUNT' || status === 400) {
        setError(
          'Akun ini dibuat lewat Google dan belum punya kata sandi. Masuk dengan Google, lalu buat kata sandi di halaman Akun, tab Profil.',
        );
      } else if (status === 403) setError('Email ini belum diverifikasi.');
      else if (status === 429) setError('Kode baru saja dikirim. Tunggu satu menit.');
      else setError('Kode gagal dikirim. Coba lagi.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard
      cat="maya"
      title="Lupa kata sandi?"
      description="Masukkan email akunmu. Kami kirim kode 6 digit untuk membuat kata sandi baru."
    >
      <form onSubmit={(event) => void submit(event)} className="mt-6 grid gap-5" noValidate>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          hint="Email yang dipakai saat daftar."
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <FormError>{error}</FormError>
        <Button type="submit" size="lg" busy={busy}>
          Kirim kode
        </Button>
      </form>
      <p className="mt-5 text-[15px] text-body">
        Sudah ingat?{' '}
        <Link to="/masuk" className={authLink}>
          Masuk
        </Link>
      </p>
    </AuthCard>
  );
}
