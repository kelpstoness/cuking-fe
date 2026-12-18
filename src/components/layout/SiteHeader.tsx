import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ListIcon, XIcon } from '@phosphor-icons/react';
import { ButtonLink } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/AuthContext';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { openingStatus } from '@/lib/openingHours';
import { cn } from '@/lib/cn';

// Screening tidak di navbar; ajakannya ada di beranda, katalog, Tentang, dan footer.
// `end` membuat Beranda hanya aktif di "/", bukan di semua halaman.
const links = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/kucing', label: 'Kucing', end: false },
  { to: '/menu', label: 'Menu', end: false },
  { to: '/artikel', label: 'Artikel', end: false },
  { to: '/tentang', label: 'Tentang', end: false },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const settings = useSiteSettings();
  const status = openingStatus(settings.data?.opening_hours);

  const account = user
    ? isAdmin
      ? { to: '/admin', label: 'Panel admin' }
      : { to: '/akun', label: 'Akun saya' }
    : { to: '/masuk', label: 'Masuk' };

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  // Escape menutup menu dan mengembalikan fokus ke tombolnya. Tanpa ini,
  // pengguna keyboard terjebak di panel menu.
  useEffect(() => {
    if (!open) return;
    // Fokus pindah ke panel supaya pengguna keyboard dan pembaca layar langsung di menu.
    document.querySelector<HTMLElement>('#menu-ponsel a')?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bone">
      <div className="mx-auto flex h-18 max-w-[90rem] items-center justify-between gap-6 px-5 md:px-8">
        <Link to="/" className="shrink-0" aria-label="Bilik Kucing, ke beranda">
          <img
            src="/brand/logo-header-240.webp"
            alt="Bilik Kucing"
            className="h-11 w-auto"
            width={240}
            height={108}
          />
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Navigasi utama">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                cn(
                  'inline-flex min-h-11 items-center font-medium underline-offset-8 hover:underline',
                  isActive ? 'text-green underline decoration-2' : 'text-ink',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-4">
          <Link
            to={account.to}
            className="hidden min-h-11 items-center font-medium text-ink underline-offset-8 hover:underline sm:inline-flex"
          >
            {account.label}
          </Link>
          {isAdmin ? null : (
            <div className="hidden sm:block">
              <ButtonLink to="/reservasi">Reservasi meja</ButtonLink>
            </div>
          )}
          <button
            ref={toggleRef}
            type="button"
            className="inline-flex min-h-11 items-center gap-2 rounded-control border-[1.5px] border-ink bg-white px-4 text-[15px] font-semibold text-ink lg:hidden"
            aria-expanded={open}
            aria-controls="menu-ponsel"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <XIcon size={18} aria-hidden /> : <ListIcon size={18} aria-hidden />}
            {open ? 'Tutup' : 'Menu'}
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="menu-ponsel"
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] animate-drawer overflow-y-auto border-b border-line bg-bone px-5 pb-6 shadow-raised md:px-8 lg:hidden"
        >
          <nav className="flex flex-col" aria-label="Navigasi utama ponsel">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  cn(
                    'border-b border-line py-3.5 font-display text-2xl font-extrabold tracking-tight',
                    isActive ? 'text-green' : 'text-ink',
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-5 grid gap-3 sm:hidden">
            {isAdmin ? null : (
              <ButtonLink to="/reservasi" size="lg">
                Reservasi meja
              </ButtonLink>
            )}
            <ButtonLink to={account.to} size="lg" variant="secondary">
              {account.label}
            </ButtonLink>
          </div>
          {status ? (
            <p className="mt-5 text-sm text-body">
              {status.label}. Jam buka {status.hours}.
            </p>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}
