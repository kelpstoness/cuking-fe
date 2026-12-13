import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/features/auth/AuthContext';
import { useNoIndex } from '@/lib/usePageMeta';
import { isMockMode } from '@/lib/api';
import { AuthCard, MockNote } from '@/features/auth/AuthCard';
import { authLink } from '@/features/auth/styles';
import { Button } from '@/components/ui/Button';
import { FormError, Input } from '@/components/ui/Field';

const schema = z.object({
  email: z.string().email('Format email belum benar.'),
  password: z.string().min(1, 'Kata sandi wajib diisi.'),
});

type FormValues = z.infer<typeof schema>;

export function AdminLoginPage() {
  useNoIndex();
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  if (user && user.role === 'admin') return <Navigate to="/admin" replace />;

  const onSubmit = async (values: FormValues) => {
    setError(null);
    try {
      const account = await login(values.email, values.password);
      if (account.role !== 'admin') {
        setError('Akun ini bukan akun pengelola.');
        return;
      }
      navigate('/admin', { replace: true });
    } catch {
      setError('Email atau kata sandi tidak cocok.');
    }
  };

  return (
    <main className="grid min-h-dvh place-items-center [&>div]:w-full">
      <AuthCard cat="face" title="Masuk admin" description="Khusus pengelola Bilik Kucing.">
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
        <p className="mt-5 text-[15px]">
          <Link to="/" className={authLink}>
            Kembali ke situs
          </Link>
        </p>
        {isMockMode ? (
          <MockNote>Mode data contoh: admin@bilikkucing.test, admin123.</MockNote>
        ) : null}
      </AuthCard>
    </main>
  );
}
