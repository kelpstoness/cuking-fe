import { Link } from 'react-router-dom';
import { InstagramIcon, WhatsAppIcon } from '@/components/ui/icons';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { waLink } from '@/lib/format';

/**
 * Footer hitam dengan tinta krem. Tanpa garis pemisah: jarak dan warna teks
 * yang membagi blok. Bagian paling bawah adalah pita krem berisi kredit
 * program Asah, supaya logo mitra tetap terbaca di latar terang.
 */
export function SiteFooter() {
  const { data } = useSiteSettings();
  const settings = data;

  return (
    <footer className="mt-16 bg-ink text-cream sm:mt-24">
      <div className="wrap border-b border-cream/15 py-12 sm:py-14">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr] md:gap-12">
          <div>
            <p className="font-display text-4xl leading-none text-cream sm:text-5xl">
              Bilik Kucing
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/80">
              Cat cafe dan eatery di Kukusan, Beji, Depok. Sebagian kucing di sini adalah kucing
              rescue yang sedang mencari rumah.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              {settings ? (
                <a
                  href={waLink(
                    settings.whatsapp_number,
                    'Halo Bilik Kucing, saya mau tanya soal reservasi.',
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] bg-cream px-4 text-sm font-semibold text-ink transition-colors hover:bg-sand"
                >
                  <WhatsAppIcon size={18} /> WhatsApp
                </a>
              ) : null}
              {settings?.instagram_handle ? (
                <a
                  href={`https://instagram.com/${settings.instagram_handle.replace('@', '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-cream/85 transition-colors hover:text-cream"
                >
                  <InstagramIcon size={18} /> {settings.instagram_handle}
                </a>
              ) : null}
            </div>
          </div>

          <div className="text-sm">
            <p className="mb-4 font-semibold text-cream">Halaman</p>
            <ul className="flex flex-col gap-1">
              <li>
                <Link
                  to="/kucing"
                  className="inline-flex min-h-11 items-center text-cream/85 transition-colors hover:text-cream"
                >
                  Daftar kucing
                </Link>
              </li>
              <li>
                <Link
                  to="/kuis"
                  className="inline-flex min-h-11 items-center text-cream/85 transition-colors hover:text-cream"
                >
                  Cerita rumah
                </Link>
              </li>
              <li>
                <Link
                  to="/menu"
                  className="inline-flex min-h-11 items-center text-cream/85 transition-colors hover:text-cream"
                >
                  Menu dan promo
                </Link>
              </li>
              <li>
                <Link
                  to="/artikel"
                  className="inline-flex min-h-11 items-center text-cream/85 transition-colors hover:text-cream"
                >
                  Artikel
                </Link>
              </li>
              <li>
                <Link
                  to="/tentang"
                  className="inline-flex min-h-11 items-center text-cream/85 transition-colors hover:text-cream"
                >
                  Tentang
                </Link>
              </li>
            </ul>
          </div>

          <div className="text-sm">
            <p className="mb-4 font-semibold text-cream">Mampir</p>
            <address className="not-italic text-cream/85">
              {settings?.address ?? 'Jl. K.H.M. Usman No.80A, Kukusan, Beji, Depok'}
            </address>
            <p className="mt-3 text-cream/85">
              {settings?.opening_hours ?? 'Selasa sampai Minggu, 12.00 sampai 21.00'}
            </p>
            <p className="mt-3 text-cream/75">Reservasi lewat WhatsApp sebelum datang.</p>
          </div>
        </div>
      </div>

      <div className="bg-cream text-ink">
        <div className="wrap flex flex-col gap-3 pb-24 pt-6 sm:pb-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <a
              href="https://www.dicoding.com/asah"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center"
            >
              <img
                src="/brand/partners/asah.webp"
                alt="Asah"
                width={285}
                height={102}
                loading="lazy"
                className="h-8 w-auto"
              />
            </a>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 text-xs font-medium text-ink-muted">
              <span>led by</span>
              <a
                href="https://www.dicoding.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center"
              >
                <img
                  src="/brand/partners/dicoding.webp"
                  alt="Dicoding"
                  width={520}
                  height={145}
                  loading="lazy"
                  className="h-5 w-auto"
                />
              </a>
              <span aria-hidden="true" className="mx-1 hidden h-4 w-px bg-ink/25 sm:block" />
              <span>supported by</span>
              <a
                href="https://www.gotocompany.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center"
              >
                <img
                  src="/brand/partners/goto.webp"
                  alt="GoTo"
                  width={190}
                  height={79}
                  loading="lazy"
                  className="h-5 w-auto"
                />
              </a>
            </div>
          </div>

          <p className="text-xs text-ink-muted">Proyek capstone Asah 2026 tim A26-CS044.</p>
        </div>
      </div>
    </footer>
  );
}
