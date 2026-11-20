import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/features/auth/AuthContext';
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
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    setError(null);
    try {
      await registerUser({ full_name: values.full_name, email: values.email, password: values.password });
      navigate(params.get('lanjut') ?? '/akun', { replace: true });
    } catch {
      setError('Pendaftaran gagal. Email mungkin sudah dipakai.');
    }
  };

  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:items-center">
      <div>
        <h1 className="text-4xl text-brown sm:text-5xl">Buat akun adopter</h1>
        <p className="mt-3 text-brown-muted">
          Cukup nama, email, dan kata sandi. Setelah masuk, kamu bisa menyimpan hasil kuis dan mengajukan
          adopsi.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card-flat flex flex-col gap-5 p-6" noValidate>
        <Input label="Nama lengkap" required autoComplete="name" error={errors.full_name?.message} {...register('full_name')} />
        <Input label="Email" type="email" required autoComplete="email" error={errors.email?.message} {...register('email')} />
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
        <p className="text-sm text-brown-muted">
          Sudah punya akun?{' '}
          <Link to="/masuk" className="font-semibold text-brown underline underline-offset-4">
            Masuk
          </Link>
        </p>
      </form>
    </div>
  );
}
