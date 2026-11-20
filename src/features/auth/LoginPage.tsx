import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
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

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } });

  const onSubmit = async (values: FormValues) => {
    setError(null);
    try {
      const user = await login(values.email, values.password);
      const next = params.get('lanjut');
      navigate(next ?? (user.role === 'adopter' ? '/akun' : '/admin'), { replace: true });
    } catch {
      setError('Email atau kata sandi tidak cocok.');
    }
  };

  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:items-center">
      <div>
        <h1 className="text-4xl text-brown sm:text-5xl">Masuk ke akunmu</h1>
        <p className="mt-3 text-brown-muted">
          Akun dipakai untuk mengajukan adopsi dan memantau status pengajuannya. Pengelola kafe memakai
          halaman masuk yang sama.
        </p>
        {isMockMode ? (
          <div className="mt-6 rounded-[var(--radius-field)] border border-brown/20 bg-paper px-4 py-3 text-xs text-brown-muted">
            <p className="font-semibold text-brown">Mode data contoh</p>
            <p className="mt-1">Admin: admin@bilikkucing.test / admin123</p>
            <p>Pengunjung: adopter@bilikkucing.test / adopter123</p>
          </div>
        ) : null}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card-flat flex flex-col gap-5 p-6" noValidate>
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
        <p className="text-sm text-brown-muted">
          Belum punya akun?{' '}
          <Link to="/daftar" className="font-semibold text-brown underline underline-offset-4">
            Daftar di sini
          </Link>
        </p>
      </form>
    </div>
  );
}
