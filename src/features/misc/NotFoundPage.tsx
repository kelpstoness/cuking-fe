import { ButtonLink } from '@/components/ui/Button';
import { usePageMeta } from '@/lib/usePageMeta';

export function NotFoundPage() {
  usePageMeta(
    'Halaman tidak ditemukan, Bilik Kucing',
    'Alamat ini tidak ada di Bilik Kucing. Kembali ke beranda atau lihat kucing yang bisa diadopsi.',
    { index: false },
  );

  return (
    <div className="wrap py-14 sm:py-24">
      <div className="grid items-center gap-10 md:grid-cols-12 md:gap-12">
        <div className="md:col-span-7">
          <p className="chapter">
            <span className="chapter-num">404</span>
            Halaman tidak ada
          </p>
          <h1 className="display-hero mt-5 text-ink">Tersesat, tapi masih dekat kafe.</h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-muted">
            Alamat ini tidak ada. Mungkin salah ketik, atau halamannya sudah dipindahkan. Kucingnya
            masih di tempat yang sama.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
            <ButtonLink to="/">Ke beranda</ButtonLink>
            <ButtonLink to="/kucing" variant="link">
              Lihat kucing
            </ButtonLink>
          </div>
        </div>

        <figure className="md:col-span-5">
          <div className="rounded-[var(--radius-card)] bg-sand p-8 sm:p-10">
            <img
              src="/illustrations/petsy.webp"
              alt=""
              aria-hidden="true"
              className="mx-auto w-40 sm:w-48"
            />
          </div>
          <figcaption className="mt-2.5 border-t border-ink/15 pt-2 text-xs text-ink-muted">
            Ilustrasi Petsy, kucing yang tinggal di kafe.
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
