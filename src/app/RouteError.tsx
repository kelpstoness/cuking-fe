import { useRouteError } from 'react-router-dom';
import { ButtonLink } from '@/components/ui/Button';

export function RouteError() {
  const error = useRouteError();
  return (
    <div className="mx-auto max-w-xl px-5 py-20">
      <img src="/illustrations/cat-face.webp" alt="" className="w-24" />
      <h1 className="mt-6 text-4xl text-ink">Halaman ini gagal dibuka</h1>
      <p className="mt-3 leading-relaxed text-body">
        {error instanceof Error ? error.message : 'Muat ulang halaman, atau kembali ke beranda.'}
      </p>
      <ButtonLink to="/" className="mt-6">
        Ke beranda
      </ButtonLink>
    </div>
  );
}
