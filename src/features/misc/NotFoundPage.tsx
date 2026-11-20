import { ButtonLink } from '@/components/ui/Button';
import { PawIcon } from '@/components/ui/icons';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
      <PawIcon size={48} />
      <h1 className="mt-4 text-5xl text-brown">Halaman tidak ada</h1>
      <p className="mt-3 text-brown-muted">
        Alamat ini tidak dikenal. Mungkin tautannya salah ketik, atau halamannya sudah dipindah.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <ButtonLink to="/">Ke beranda</ButtonLink>
        <ButtonLink to="/kucing" variant="outline">
          Lihat kucing
        </ButtonLink>
      </div>
    </div>
  );
}
