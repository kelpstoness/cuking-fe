import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ButtonLink } from '@/components/ui/Button';
import { CloseIcon, InstagramIcon, MenuIcon, WhatsAppIcon } from '@/components/ui/icons';
import { useAuth } from '@/features/auth/AuthContext';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { openingStatus } from '@/lib/openingHours';
import { waLink } from '@/lib/format';
import { cn } from '@/lib/cn';

const links = [
  { to: '/kucing', label: 'Kucing' },
  { to: '/menu', label: 'Menu & promo' },
  { to: '/artikel', label: 'Artikel' },
  { to: '/tentang', label: 'Tentang' },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const { user } = useAuth();
  const settings = useSiteSettings();
  const status = openingStatus(settings.data?.opening_hours);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  // Escape menutup menu dan mengembalikan fokus ke tombolnya. Tanpa ini,
  // pengguna keyboard terjebak di panel menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const reservasi = settings.data ? (
    <a
      href={waLink(settings.data.whatsapp_number, 'Halo Bilik Kucing, saya mau reservasi meja.')}
      target="_blank"
      rel="noreferrer"
      className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] bg-ink px-4 text-sm font-semibold text-cream transition-colors duration-200 hover:bg-tosca-deep active:translate-y-px md:min-h-10"
    >
      <WhatsAppIcon size={16} />
      Reservasi
    </a>
  ) : null;

  return (
    <>
      <div className="bg-tosca-deep text-cream">
        <div className="wrap flex min-h-9 items-center justify-between gap-4 py-1.5 text-xs">
          <p className="flex min-w-0 items-center gap-2">
            <span
              className={cn(
                'size-1.5 shrink-0 rounded-full',
                status?.open ? 'bg-sand' : 'bg-cream/55',
              )}
              aria-hidden="true"
            />
            <span className="truncate">
              {status
                ? `${status.label} · ${status.hours}`
                : 'Selasa sampai Minggu, 12.00 sampai 21.00'}
            </span>
            <span className="hidden shrink-0 text-cream/45 sm:inline" aria-hidden="true">
              /
            </span>
            <span className="hidden truncate sm:inline">
              {settings.data?.address ?? 'Kukusan, Beji, Depok'}
            </span>
          </p>

          <div className="hidden shrink-0 items-center gap-4 sm:flex">
            {settings.data?.instagram_handle ? (
              <a
                href={`https://instagram.com/${settings.data.instagram_handle.replace('@', '')}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-cream/85 transition-colors hover:text-cream"
              >
                <InstagramIcon size={14} />
                {settings.data.instagram_handle}
              </a>
            ) : null}
            {settings.data ? (
              <a
                href={waLink(settings.data.whatsapp_number, 'Halo Bilik Kucing, saya mau tanya.')}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-cream/85 transition-colors hover:text-cream"
              >
                <WhatsAppIcon size={14} />
                WhatsApp
              </a>
            ) : null}
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-ink/12 bg-page">
        <div className="wrap grid h-16 grid-cols-[auto_1fr_auto] items-center gap-4 md:h-[4.5rem]">
          <Link
            to="/"
            className="flex min-h-11 shrink-0 items-center gap-2.5"
            aria-label="Bilik Kucing, ke beranda"
          >
            <img
              src="/brand/logo-header-240.webp"
              alt="Bilik Kucing"
              className="h-9 w-auto md:h-10"
              width={240}
              height={108}
              decoding="async"
            />
          </Link>

          <nav
            className="hidden items-center justify-center gap-7 md:flex"
            aria-label="Navigasi utama"
          >
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    'link-wipe inline-flex min-h-11 items-center text-sm font-semibold transition-colors',
                    isActive ? 'text-ink' : 'text-ink-muted hover:text-ink',
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {user ? (
              <ButtonLink
                to={user.role === 'adopter' ? '/akun' : '/admin'}
                variant="link"
                size="sm"
              >
                {user.role === 'adopter' ? 'Akun saya' : 'Panel admin'}
              </ButtonLink>
            ) : (
              <ButtonLink to="/masuk" variant="ghost" size="sm">
                Masuk
              </ButtonLink>
            )}
            {reservasi}
          </div>

          <div className="col-start-3 flex items-center gap-1 md:hidden">
            {reservasi}
            <button
              ref={toggleRef}
              type="button"
              className="grid size-11 place-items-center rounded-[2px] text-ink hover:bg-sand"
              aria-expanded={open}
              aria-controls="menu-mobile"
              aria-label={open ? 'Tutup menu' : 'Buka menu'}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
            </button>
          </div>
        </div>

        {open ? (
          <div id="menu-mobile" className="border-t border-ink/10 bg-cream md:hidden">
            <nav className="wrap flex flex-col pb-1 pt-1" aria-label="Navigasi utama ponsel">
              {links.map((link, index) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    cn(
                      'flex items-baseline gap-4 border-b border-ink/10 py-3.5 font-display text-3xl leading-none',
                      isActive ? 'text-tosca-deep' : 'text-ink',
                    )
                  }
                >
                  <span className="text-xs font-sans font-semibold tabular-nums text-ink-muted">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {link.label}
                </NavLink>
              ))}
              <NavLink
                to="/kuis"
                className="flex items-baseline gap-4 border-b border-ink/10 py-3.5 font-display text-3xl leading-none text-ink"
              >
                <span className="text-xs font-sans font-semibold tabular-nums text-ink-muted">
                  {String(links.length + 1).padStart(2, '0')}
                </span>
                Cerita rumah
              </NavLink>
            </nav>

            <div className="wrap flex flex-wrap items-center gap-x-5 gap-y-2 py-4 text-sm">
              {settings.data ? (
                <a
                  href={waLink(settings.data.whatsapp_number, 'Halo Bilik Kucing, saya mau tanya.')}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 font-semibold text-ink"
                >
                  <WhatsAppIcon size={18} /> WhatsApp
                </a>
              ) : null}
              <p className="text-ink-muted">{status ? status.hours : '12.00 sampai 21.00'}</p>
              <NavLink
                to={user ? (user.role === 'adopter' ? '/akun' : '/admin') : '/masuk'}
                className="ml-auto inline-flex min-h-11 items-center font-semibold text-ink underline underline-offset-4"
              >
                {user ? (user.role === 'adopter' ? 'Akun saya' : 'Panel admin') : 'Masuk'}
              </NavLink>
            </div>
          </div>
        ) : null}
      </header>
    </>
  );
}
