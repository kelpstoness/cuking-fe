import { ButtonLink } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
      <img src="/illustrations/petsy.webp" alt="" aria-hidden="true" className="float-slow mx-auto w-32" />
      <h1 className="mt-4 text-5xl text-brown">Nyasar</h1>
      <p className="mt-3 text-brown-muted">Halaman ini nggak ada. Mungkin salah ketik.</p>
      <div className="mt-6 flex justify-center gap-3">
        <ButtonLink to="/">Ke beranda</ButtonLink>
        <ButtonLink to="/kucing" variant="outline">
          Lihat kucing
        </ButtonLink>
      </div>
    </div>
  );
}
