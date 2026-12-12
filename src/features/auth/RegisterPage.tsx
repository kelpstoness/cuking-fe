import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/features/auth/AuthContext';
import { usePageMeta } from '@/lib/usePageMeta';
import { safeNextPath } from '@/lib/safeNextPath';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';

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
  const { register: registerUser } = useAuth();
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
      await registerUser({
        full_name: values.full_name,
        email: values.email,
        password: values.password,
      });
      navigate(safeNextPath(params.get('lanjut'), '/akun'), { replace: true });
    } catch {
      setError('Pendaftaran gagal. Email mungkin sudah dipakai.');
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
              Catat pengajuanmu, lalu ikuti kabarnya.
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-cream/80">
              Akun dipakai untuk mengirim pengajuan adopsi dan melihat statusnya.
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-10">
          <p className="text-xs font-semibold text-ink-muted">Akun baru</p>
          <h1 className="display-lg mt-2 text-ink">Buat akun</h1>
          <p className="mt-2 text-ink-muted">Cukup nama, email, dan kata sandi.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-7 flex flex-col gap-5" noValidate>
            <Input
              label="Nama lengkap"
              required
              autoComplete="name"
              error={errors.full_name?.message}
              {...register('full_name')}
            />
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
              autoComplete="new-password"
              hint="Minimal 6 karakter."
              error={errors.password?.message}
              {...register('password')}
            />
            <Input
              label="Ulangi kata sandi"
              type="password"
              required
              autoComplete="new-password"
              error={errors.confirm?.message}
              {...register('confirm')}
            />
            {error ? (
              <p role="alert" className="text-sm font-semibold text-clay-deep">
                {error}
              </p>
            ) : null}
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Membuat akun' : 'Buat akun'}
            </Button>
          </form>

          <p className="mt-5 text-sm text-ink-muted">
            Sudah punya akun?{' '}
            <Link to="/masuk" className="font-semibold text-ink underline underline-offset-4">
              Masuk
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
