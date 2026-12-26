import { useEffect } from 'react';
import { useRouteError } from 'react-router-dom';
import { Button, ButtonLink } from '@/components/ui/Button';
import { isChunkLoadError, reloadOnceForChunkError } from '@/lib/chunkReload';

export function RouteError() {
  const error = useRouteError();
  const chunkError = isChunkLoadError(error);

  useEffect(() => {
    if (chunkError) {
      reloadOnceForChunkError();
    }
  }, [chunkError]);

  const message = chunkError
    ? 'Situs baru saja diperbarui. Muat ulang halaman untuk mengambil versi terbaru.'
    : error instanceof Error
      ? error.message
      : 'Muat ulang halaman, atau kembali ke beranda.';

  return (
    <div className="mx-auto max-w-xl px-5 py-20">
      <img src="/illustrations/cat-face.webp" alt="" className="w-24" />
      <h1 className="mt-6 text-4xl text-ink">Halaman ini gagal dibuka</h1>
      <p className="mt-3 leading-relaxed text-body">{message}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button onClick={() => window.location.reload()}>Muat ulang halaman</Button>
        <ButtonLink to="/" variant="secondary">
          Ke beranda
        </ButtonLink>
      </div>
    </div>
  );
}
