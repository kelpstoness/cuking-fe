import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/features/auth/AuthContext';
import { isMockMode } from '@/lib/api';
import { usePageMeta } from '@/lib/usePageMeta';
import { safeNextPath } from '@/lib/safeNextPath';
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
      const fallback = user.role === 'adopter' ? '/akun' : '/admin';
      navigate(safeNextPath(params.get('lanjut'), fallback), { replace: true });
    } catch {
      setError('Email atau kata sandi tidak cocok.');
    }
  };

  return (
    <div className="wrap py-10 sm:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[var(--radius-card)] border border-ink/12 bg-paper md:max-w-xl lg:max-w-5xl lg:grid-cols-2">
        <div className="relative hidden min-h-[36rem] lg:block">
          <img
            src="/media/cafe/hero-people.webp"
            alt="Pengunjung memangku kucing di Bilik Kucing"
            className="absolute inset-0 size-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-8">
            <p className="font-display text-3xl leading-tight text-cream">
              Satu akun untuk mengikuti proses adopsi.
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-cream/80">
              Status pengajuan dan pesan dari pengelola ada di satu tempat.
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-10">
          <p className="text-xs font-semibold text-ink-muted">Akun</p>
          <h1 className="display-lg mt-2 text-ink">Masuk</h1>
          <p className="mt-2 text-ink-muted">Untuk mengajukan adopsi dan memeriksa statusnya.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-7 flex flex-col gap-5" noValidate>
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

          <p className="mt-5 text-sm text-ink-muted">
            Belum punya akun?{' '}
            <Link to="/daftar" className="font-semibold text-ink underline underline-offset-4">
              Daftar di sini
            </Link>
          </p>

          {isMockMode ? (
            <div className="mt-6 rounded-[var(--radius-field)] border border-ink/15 bg-page px-4 py-3 text-xs text-ink-muted">
              <p className="font-semibold text-ink">Mode data contoh</p>
              <p className="mt-1">Admin: admin@bilikkucing.test / admin123</p>
              <p>Pengunjung: adopter@bilikkucing.test / adopter123</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
