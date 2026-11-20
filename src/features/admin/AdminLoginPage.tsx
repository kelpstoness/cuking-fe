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
    <div className="grid min-h-dvh bg-cream lg:grid-cols-2">
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm">
          <img src="/brand/logo-original.png" alt="Bilik Kucing" className="h-10 w-auto" width={1146} height={517} />
          <h1 className="mt-6 text-4xl text-brown">Masuk panel admin</h1>
          <p className="mt-2 text-sm text-brown-muted">
            Dipakai pengelola kafe untuk memperbarui data kucing, menu, promo, artikel, dan meninjau pengajuan
            adopsi.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 flex flex-col gap-4" noValidate>
            <Input label="Email" type="email" required autoComplete="email" error={errors.email?.message} {...register('email')} />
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
            <p className="mt-5 rounded-[var(--radius-field)] bg-sand px-4 py-3 text-xs text-brown-muted">
              Mode data contoh. Admin: admin@bilikkucing.test / admin123
            </p>
          ) : null}

          <Link to="/" className="mt-6 inline-block text-sm font-semibold text-brown underline underline-offset-4">
            Kembali ke situs
          </Link>
        </div>
      </div>

      <div className="hidden bg-brown lg:block">
        <div className="flex h-full flex-col justify-end p-10 text-cream">
          <p className="max-w-sm text-2xl leading-snug">
            Satu tempat untuk memperbarui profil kucing, mengatur menu, dan meninjau pengajuan adopsi.
          </p>
          <p className="mt-4 text-sm text-cream/70">
            Semua perubahan langsung tampil di halaman publik setelah disimpan.
          </p>
        </div>
      </div>
    </div>
  );
}
