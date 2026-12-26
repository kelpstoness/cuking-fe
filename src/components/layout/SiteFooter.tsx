import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { EnvelopeSimpleIcon, InstagramLogoIcon, WhatsappLogoIcon } from '@phosphor-icons/react';
import { useIsAdmin } from '@/features/auth/useIsAdmin';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { openingStatus } from '@/lib/openingHours';
import { waLink } from '@/lib/format';

const linkClass =
  'inline-flex min-h-11 items-center text-body underline-offset-4 hover:text-ink hover:underline sm:min-h-8';

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold text-ink">{title}</p>
      <ul className="text-[15px]">{children}</ul>
    </div>
  );
}

function Partner({
  href,
  src,
  alt,
  width,
  height,
  className,
}: {
  href: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  className: string;
}) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center">
      <img src={src} alt={alt} width={width} height={height} loading="lazy" className={className} />
    </a>
  );
}

export function SiteFooter() {
  const { data: settings } = useSiteSettings();
  const isAdmin = useIsAdmin();
  const status = openingStatus(settings?.opening_hours);
  const today = status
    ? status.label === 'Tutup hari ini'
      ? 'Hari ini tutup'
      : `Hari ini buka ${status.hours}`
    : settings?.opening_hours;

  // pb-24: ruang bawah supaya tombol "Tanya kafe" tidak menutupi teks footer saat halaman habis.
  return (
    <footer className="bg-primary pb-24 text-ink">
      <div className="wrap pt-12 sm:pt-14">
        <div className="flex flex-col justify-between gap-10 lg:flex-row">
          <div>
            <p className="font-display text-3xl font-extrabold tracking-tight">
              {settings?.cafe_name ?? 'Bilik Kucing'}
            </p>
            <p className="mt-3 text-[15px] font-semibold">{today}</p>
            <address className="mt-1 max-w-xs text-[15px] leading-relaxed text-body not-italic">
              {settings?.address}
            </address>
          </div>

          <nav
            className="grid grid-cols-2 gap-x-10 gap-y-8 sm:grid-cols-3 sm:gap-x-16"
            aria-label="Navigasi footer"
          >
            <Column title="Kunjungi">
              <li>
                <Link to="/menu" className={linkClass}>
                  Menu dan promo
                </Link>
              </li>
              {isAdmin ? null : (
                <>
                  <li>
                    <Link to="/reservasi" className={linkClass}>
                      Reservasi meja
                    </Link>
                  </li>
                  <li>
                    <Link to="/reservasi/cek" className={linkClass}>
                      Cek reservasi
                    </Link>
                  </li>
                </>
              )}
              <li>
                <Link to="/tentang" className={linkClass}>
                  Tentang
                </Link>
              </li>
            </Column>
            <Column title="Adopsi">
              <li>
                <Link to="/adopsi" className={linkClass}>
                  Adopsi
                </Link>
              </li>
              {isAdmin ? null : (
                <>
                  <li>
                    <Link to="/kuis" className={linkClass}>
                      Screening
                    </Link>
                  </li>
                  <li>
                    <Link to="/akun" className={linkClass}>
                      Pengajuan saya
                    </Link>
                  </li>
                </>
              )}
              <li>
                <Link to="/artikel" className={linkClass}>
                  Artikel
                </Link>
              </li>
            </Column>
            {settings ? (
              <Column title="Kontak">
                <li>
                  <a
                    href={waLink(settings.whatsapp_number, 'Halo Bilik Kucing, saya mau tanya.')}
                    target="_blank"
                    rel="noreferrer"
                    className={`${linkClass} gap-2`}
                  >
                    <WhatsappLogoIcon size={18} aria-hidden />
                    WhatsApp
                  </a>
                </li>
                {settings.instagram_handle ? (
                  <li>
                    <a
                      href={`https://instagram.com/${settings.instagram_handle.replace('@', '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className={`${linkClass} gap-2`}
                    >
                      <InstagramLogoIcon size={18} aria-hidden />
                      Instagram
                    </a>
                  </li>
                ) : null}
                {settings.email_contact ? (
                  <li>
                    <a href={`mailto:${settings.email_contact}`} className={`${linkClass} gap-2`}>
                      <EnvelopeSimpleIcon size={18} aria-hidden />
                      Email
                    </a>
                  </li>
                ) : null}
              </Column>
            ) : null}
          </nav>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-x-8 rounded-control bg-white px-3 pt-0.5 pb-2.5 text-[11px] text-mute sm:px-5 sm:py-3 sm:text-[13px] lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-5">
            <Partner
              href="https://www.dicoding.com/asah"
              src="/brand/partners/asah.webp"
              alt="Asah"
              width={285}
              height={102}
              className="h-5 w-auto sm:h-9"
            />
            <span className="inline-flex items-center gap-1.5 sm:gap-2">
              led by
              <Partner
                href="https://www.dicoding.com"
                src="/brand/partners/dicoding.webp"
                alt="Dicoding"
                width={520}
                height={145}
                className="h-3.5 w-auto sm:h-6"
              />
            </span>
            <span className="inline-flex items-center gap-1.5 sm:gap-2">
              supported by
              <Partner
                href="https://www.gotocompany.com"
                src="/brand/partners/goto.webp"
                alt="GoTo"
                width={190}
                height={79}
                className="h-3.5 w-auto sm:h-6"
              />
            </span>
          </div>
          <p>Proyek capstone Asah 2026, tim A26-CS044</p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] text-body">
          <p>
            © {new Date().getFullYear()} {settings?.cafe_name ?? 'Bilik Kucing'}
          </p>
          <Link to="/syarat-ketentuan" className={linkClass}>
            Syarat dan Ketentuan
          </Link>
          <Link to="/kebijakan-privasi" className={linkClass}>
            Kebijakan Privasi
          </Link>
        </div>
      </div>
    </footer>
  );
}
