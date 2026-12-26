import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/api';
import { GoogleButton } from '@/features/auth/GoogleButton';
import { AuthCard } from '@/features/auth/AuthCard';
import { authLink } from '@/features/auth/styles';
import { ApiError } from '@/types/api';
import { errorCode, withReportCode } from '@/lib/api/errorCodes';
import { useAuth } from '@/features/auth/AuthContext';
import { usePageMeta } from '@/lib/usePageMeta';
import { Button } from '@/components/ui/Button';
import { FormError, Input } from '@/components/ui/Field';

const schema = z
  .object({
    full_name: z.string().min(2, 'Nama minimal 2 karakter.'),
    email: z.string().email('Format email belum benar.'),
    password: z.string().min(6, 'Kata sandi minimal 6 karakter.'),
    confirm: z.string(),
  })
  .refine((values) => values.password === values.confirm, {
    path: ['confirm'],
    message: 'Kata sandi belum sama.',
  });

type FormValues = z.infer<typeof schema>;

export function RegisterPage() {
  const { user: signedIn } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  usePageMeta(
    'Daftar akun, Bilik Kucing',
    'Buat akun Bilik Kucing untuk mengirim pengajuan adopsi dan mengikuti kabarnya.',
    { index: false },
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    setError(null);
    try {
      await api.auth.register({
        full_name: values.full_name,
        email: values.email,
        password: values.password,
      });
      const next = new URLSearchParams(params);
      next.set('email', values.email);
      navigate(`/verifikasi-email?${next.toString()}`);
    } catch (cause) {
      setError(
        errorCode(cause) === 'EMAIL_TAKEN' || (cause instanceof ApiError && cause.status === 409)
          ? 'Email ini sudah terdaftar. Coba masuk.'
          : withReportCode('Pendaftaran gagal. Coba lagi sebentar lagi.', cause),
      );
    }
  };

  if (signedIn) return <Navigate to={signedIn.role === 'admin' ? '/admin' : '/akun'} replace />;

  return (
    <AuthCard
      cat="dusty"
      title="Buat akun"
      description="Setelah mendaftar, kami kirim kode verifikasi ke emailmu."
    >
      <form
        onSubmit={(event) => void handleSubmit(onSubmit)(event)}
        className="mt-6 grid gap-5"
        noValidate
      >
        <Input
          label="Nama lengkap"
          autoComplete="name"
          error={errors.full_name?.message}
          {...register('full_name')}
        />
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
          autoComplete="new-password"
          hint="Minimal 6 karakter."
          error={errors.password?.message}
          {...register('password')}
        />
        <Input
          label="Ulangi kata sandi"
          type="password"
          autoComplete="new-password"
          error={errors.confirm?.message}
          {...register('confirm')}
        />
        <FormError>{error}</FormError>
        <p className="text-[13px] leading-relaxed text-mute">
          Dengan membuat akun, kamu menyetujui{' '}
          <Link to="/syarat-ketentuan" className={authLink}>
            Syarat dan Ketentuan
          </Link>{' '}
          serta{' '}
          <Link to="/kebijakan-privasi" className={authLink}>
            Kebijakan Privasi
          </Link>{' '}
          Bilik Kucing.
        </p>
        <Button type="submit" size="lg" busy={isSubmitting}>
          Buat akun
        </Button>
      </form>
      <GoogleButton />
      <p className="mt-5 text-[15px] text-body">
        Sudah punya akun?{' '}
        <Link to={{ pathname: '/masuk', search: params.toString() }} className={authLink}>
          Masuk
        </Link>
      </p>
    </AuthCard>
  );
}
