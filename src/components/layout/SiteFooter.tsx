import { Link } from 'react-router-dom';
import { InstagramIcon, PinIcon, ClockIcon, WhatsAppIcon } from '@/components/ui/icons';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { waLink } from '@/lib/format';

export function SiteFooter() {
  const { data } = useSiteSettings();
  const settings = data;

  return (
    <footer className="mt-20 border-t border-brown/15 bg-tosca-soft">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <img src="/brand/logo-original.png" alt="Bilik Kucing" className="h-9 w-auto" width={1146} height={517} />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-brown">
            Cat cafe dan eatery di Kukusan, Beji, Depok. Sebagian kucing di sini adalah kucing rescue yang
            sedang mencari rumah.
          </p>
        </div>

        <div className="text-sm">
          <h2 className="mb-3 font-sans text-xs font-bold uppercase tracking-wider text-tosca-deep">
            Kunjungi
          </h2>
          <p className="flex gap-2 text-brown">
            <PinIcon size={18} />
            <span>{settings?.address ?? 'Jl. K.H.M. Usman No.80A, Kukusan, Beji, Depok'}</span>
          </p>
          <p className="mt-3 flex gap-2 text-brown">
            <ClockIcon size={18} />
            <span>{settings?.opening_hours ?? 'Selasa sampai Minggu, Senin tutup'}</span>
          </p>
        </div>

        <div className="text-sm">
          <h2 className="mb-3 font-sans text-xs font-bold uppercase tracking-wider text-tosca-deep">
            Halaman
          </h2>
          <ul className="flex flex-col gap-2">
            <li>
              <Link to="/kucing" className="text-brown hover:underline">
                Daftar kucing
              </Link>
            </li>
            <li>
              <Link to="/kuis" className="text-brown hover:underline">
                Kuis kecocokan
              </Link>
            </li>
            <li>
              <Link to="/menu" className="text-brown hover:underline">
                Menu dan promo
              </Link>
            </li>
            <li>
              <Link to="/artikel" className="text-brown hover:underline">
                Artikel
              </Link>
            </li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-3">
            {settings ? (
              <a
                href={waLink(settings.whatsapp_number, 'Halo Bilik Kucing, saya mau tanya soal reservasi.')}
                className="inline-flex items-center gap-2 text-brown hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                <WhatsAppIcon size={18} /> WhatsApp
              </a>
            ) : null}
            {settings?.instagram_handle ? (
              <a
                href={`https://instagram.com/${settings.instagram_handle.replace('@', '')}`}
                className="inline-flex items-center gap-2 text-brown hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                <InstagramIcon size={18} /> {settings.instagram_handle}
              </a>
            ) : null}
          </div>
        </div>
      </div>
      <div className="border-t border-brown/15">
        <div className="mx-auto max-w-6xl px-4 py-4 text-xs text-brown-muted sm:px-6">
          Proyek capstone Asah 2026 tim A26-CS044. Data kucing dan status adopsi dikelola lewat panel admin.
        </div>
      </div>
    </footer>
  );
}
