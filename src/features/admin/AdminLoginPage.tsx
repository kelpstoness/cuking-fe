import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/features/auth/AuthContext';
import { isMockMode } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';

const schema = z.object({
  email: z.string().email('Format email belum benar.'),
  password: z.string().min(1, 'Kata sandi wajib diisi.'),
});

type FormValues = z.infer<typeof schema>;

export function AdminLoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  if (user && user.role !== 'adopter') return <Navigate to="/admin" replace />;

  const onSubmit = async (values: FormValues) => {
    setError(null);
    try {
      const account = await login(values.email, values.password);
      if (account.role === 'adopter') {
        setError('Akun ini bukan akun pengelola.');
        return;
      }
      navigate('/admin', { replace: true });
    } catch {
      setError('Email atau kata sandi tidak cocok.');
    }
  };

  return (
    <div className="min-h-dvh bg-base">
      <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 py-12 sm:px-8 lg:grid-cols-[minmax(0,22rem)_1fr] lg:py-20">
        <div>
          <img
            src="/brand/logo-original.png"
            alt="Bilik Kucing"
            className="h-10 w-auto"
            width={1146}
            height={517}
          />
          <h1 className="mt-8 text-4xl text-brown">Masuk admin</h1>
          <p className="mt-2 text-sm text-brown-muted">Khusus pengelola kafe.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 flex flex-col gap-4" noValidate>
            <Input
              label="Email"
              type="email"
              required
              autoComplete="email"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Kata sandi"
              type="password"
              required
              autoComplete="current-password"
              error={errors.password?.message}
              {...register('password')}
            />
            {error ? (
              <p role="alert" className="text-sm font-semibold text-clay-deep">
                {error}
              </p>
            ) : null}
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Memeriksa akun' : 'Masuk'}
            </Button>
          </form>

          {isMockMode ? (
            <p className="mt-6 border-t border-brown/12 pt-3 text-xs text-brown-muted">
              Mode contoh. admin@bilikkucing.test / admin123
            </p>
          ) : null}

          <Link
            to="/"
            className="mt-6 inline-block text-sm font-semibold text-brown underline decoration-brown/30 underline-offset-4 hover:decoration-brown"
          >
            Kembali ke situs
          </Link>
        </div>

        <div className="hidden justify-end lg:flex">
          <img src="/illustrations/tuna.webp" alt="" aria-hidden="true" className="float-slow w-72" />
        </div>
      </div>
    </div>
  );
}
