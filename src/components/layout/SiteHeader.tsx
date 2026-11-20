import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ButtonLink } from '@/components/ui/Button';
import { CloseIcon, MenuIcon } from '@/components/ui/icons';
import { useAuth } from '@/features/auth/AuthContext';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { waLink } from '@/lib/format';
import { WhatsAppIcon } from '@/components/ui/icons';
import { cn } from '@/lib/cn';

const links = [
  { to: '/kucing', label: 'Kucing' },
  { to: '/menu', label: 'Menu & promo' },
  { to: '/artikel', label: 'Artikel' },
  { to: '/tentang', label: 'Tentang' },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();
  const settings = useSiteSettings();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-brown/12 bg-base/95">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5" aria-label="Bilik Kucing, ke beranda">
          <img
            src="/brand/logo-original.png"
            alt="Bilik Kucing"
            className="h-8 w-auto sm:h-9"
            width={1146}
            height={517}
          />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  'inline-flex min-h-11 items-center border-b-2 px-1 text-sm font-semibold transition-colors',
                  isActive
                    ? 'border-brown text-brown'
                    : 'border-transparent text-brown-muted hover:border-brown/30 hover:text-brown',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <ButtonLink to={user.role === 'adopter' ? '/akun' : '/admin'} variant="link" size="sm">
              {user.role === 'adopter' ? 'Akun saya' : 'Panel admin'}
            </ButtonLink>
          ) : (
            <ButtonLink to="/masuk" variant="ghost" size="sm">
              Masuk
            </ButtonLink>
          )}
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('cuking:buka-tanya'))}
            className="inline-flex min-h-11 items-center text-sm font-semibold text-brown-muted hover:text-brown"
          >
            Tanya
          </button>
          {settings.data ? (
            <a
              href={waLink(settings.data.whatsapp_number, 'Halo Bilik Kucing, saya mau reservasi meja.')}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brown underline decoration-brown/30 underline-offset-[6px] hover:decoration-brown"
            >
              <WhatsAppIcon size={16} /> Reservasi
            </a>
          ) : null}
        </div>

        <button
          type="button"
          className="grid size-11 place-items-center rounded-full text-brown hover:bg-sand md:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
        </button>
      </div>

      {open ? (
        <div id="menu-mobile" className="border-t border-brown/12 bg-base px-4 pb-5 pt-3 md:hidden">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="sr-only"
            aria-label="Tutup menu"
          >
            <CloseIcon size={18} />
          </button>
          <nav className="flex flex-col" aria-label="Navigasi utama ponsel">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className="border-b border-brown/10 py-3 text-base font-semibold text-brown"
              >
                {link.label}
              </NavLink>
            ))}
            <NavLink to="/kuis" className="border-b border-brown/10 py-3 text-base font-semibold text-brown">
              Kuis kecocokan
            </NavLink>
            <NavLink
              to={user ? (user.role === 'adopter' ? '/akun' : '/admin') : '/masuk'}
              className="py-3 text-base font-semibold text-brown"
            >
              {user ? (user.role === 'adopter' ? 'Akun saya' : 'Panel admin') : 'Masuk'}
            </NavLink>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
