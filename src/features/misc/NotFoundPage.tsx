import { ButtonLink } from '@/components/ui/Button';
import { usePageMeta } from '@/lib/usePageMeta';

export function NotFoundPage() {
  usePageMeta(
    'Halaman tidak ditemukan, Bilik Kucing',
    'Alamat ini tidak ada di Bilik Kucing. Kembali ke beranda atau lihat galeri kucing.',
    { index: false },
  );

  return (
    <div className="wrap grid items-center gap-12 py-16 sm:py-24 md:grid-cols-[1.4fr_1fr]">
      <div>
        <h1 className="text-5xl leading-[1.05] text-ink sm:text-6xl lg:text-7xl">
          Halaman ini tidak ada
        </h1>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-body">
          Mungkin alamatnya salah ketik atau halamannya sudah dipindah. Kucingnya masih di tempat
          yang sama.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <ButtonLink to="/adopsi" size="lg">
            Lihat galeri kucing
          </ButtonLink>
          <ButtonLink to="/" variant="secondary" size="lg">
            Ke beranda
          </ButtonLink>
        </div>
      </div>
      <img
        src="/illustrations/petsy.webp"
        alt=""
        className="order-first w-32 md:order-none md:w-64 md:justify-self-center"
      />
    </div>
  );
}
