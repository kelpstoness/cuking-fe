import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/features/auth/AuthContext';
import { isMockMode } from '@/lib/api';
import { usePageMeta } from '@/lib/usePageMeta';
import { safeNextPath } from '@/lib/safeNextPath';
import { Button } from '@/components/ui/Button';
import { FormError, Input } from '@/components/ui/Field';
import { GoogleButton } from '@/features/auth/GoogleButton';
import { AuthCard, MockNote } from '@/features/auth/AuthCard';
import { authLink } from '@/features/auth/styles';
import { cn } from '@/lib/cn';
import { ApiError } from '@/types/api';
import { errorCode } from '@/lib/api/errorCodes';

const schema = z.object({
  email: z.string().email('Format email belum benar.'),
  password: z.string().min(1, 'Kata sandi wajib diisi.'),
});

type FormValues = z.infer<typeof schema>;

export function LoginPage() {
  const { login, user: signedIn } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  usePageMeta(
    'Masuk, Bilik Kucing',
    'Masuk ke akun Bilik Kucing untuk mengajukan adopsi dan memeriksa status pengajuan.',
    { index: false },
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: FormValues) => {
    setError(null);
    try {
      const user = await login(values.email, values.password);
      const fallback = user.role === 'admin' ? '/admin' : '/akun';
      navigate(safeNextPath(params.get('lanjut'), fallback), { replace: true });
    } catch (cause) {
      // 403 dari BE berarti kata sandinya benar, tapi email belum diverifikasi.
      if (cause instanceof ApiError && cause.status === 403) {
        navigate(`/verifikasi-email?email=${encodeURIComponent(values.email)}`);
        return;
      }
      // Akun yang dibuat lewat Google tidak punya kata sandi.
      if (errorCode(cause) === 'GOOGLE_ONLY_ACCOUNT') {
        setError('Akun ini terdaftar lewat Google. Masuk dengan tombol Google di bawah.');
        return;
      }
      setError('Email atau kata sandi tidak cocok.');
    }
  };

  // Sudah masuk: halaman ini tidak berguna, langsung ke tujuan.
  if (signedIn) {
    const fallback = signedIn.role === 'admin' ? '/admin' : '/akun';
    return <Navigate to={safeNextPath(params.get('lanjut'), fallback)} replace />;
  }

  return (
    <AuthCard
      cat="petsy"
      title="Masuk"
      description="Untuk mengajukan adopsi, memantau statusnya, dan mengatur reservasi."
    >
      <form
        onSubmit={(event) => void handleSubmit(onSubmit)(event)}
        className="mt-6 grid gap-5"
        noValidate
      >
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Kata sandi"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <FormError>{error}</FormError>
        <Button type="submit" size="lg" busy={isSubmitting}>
          Masuk
        </Button>
      </form>
      <GoogleButton />
      <div className="mt-5 flex flex-wrap justify-between gap-x-6 gap-y-3 text-[15px] text-body">
        <Link to="/lupa-password" className={cn(authLink, 'inline-flex min-h-11 items-center')}>
          Lupa kata sandi?
        </Link>
        <p>
          Belum punya akun?{' '}
          <Link to={{ pathname: '/daftar', search: params.toString() }} className={authLink}>
            Daftar
          </Link>
        </p>
      </div>
      {isMockMode ? (
        <MockNote>
          Mode data contoh. Admin: admin@bilikkucing.test, admin123. Pengunjung:
          adopter@bilikkucing.test, adopter123.
        </MockNote>
      ) : null}
    </AuthCard>
  );
}
