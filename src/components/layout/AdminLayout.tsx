import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api, isMockMode } from '@/lib/api';
import { useAuth } from '@/features/auth/AuthContext';
import { useNoIndex } from '@/lib/usePageMeta';
import { cn } from '@/lib/cn';
import {
  CatIcon,
  ChartIcon,
  CloseIcon,
  DocumentIcon,
  BowlIcon,
  LogoutIcon,
  MenuIcon,
  StarIcon,
  TicketIcon,
  TicketIcon as PromoIcon,
  UserIcon,
} from '@/components/ui/icons';

const items = [
  { to: '/admin', label: 'Ringkasan', icon: ChartIcon, end: true },
  { to: '/admin/kucing', label: 'Kucing', icon: CatIcon },
  { to: '/admin/pengajuan', label: 'Pengajuan adopsi', icon: TicketIcon },
  { to: '/admin/menu', label: 'Menu kafe', icon: BowlIcon },
  { to: '/admin/promo', label: 'Promo', icon: PromoIcon },
  { to: '/admin/artikel', label: 'Artikel', icon: DocumentIcon },
  { to: '/admin/ulasan', label: 'Ulasan', icon: StarIcon },
  { to: '/admin/pengaturan', label: 'Pengaturan situs', icon: UserIcon },
];

export function AdminLayout() {
  useNoIndex();
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { data: applications } = useQuery({
    queryKey: ['applications', 'semua'],
    queryFn: () => api.applications.list('semua'),
    enabled: Boolean(user),
  });

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  if (loading) {
    return (
      <div className="grid min-h-dvh place-items-center bg-page">
        <p className="text-sm text-ink-muted">Memeriksa sesi admin</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/admin/masuk" replace state={{ from: location.pathname }} />;
  if (user.role === 'adopter') return <Navigate to="/akun" replace />;

  const newCount =
    applications?.filter((row) => row.status === 'Baru' || row.status === 'Ditinjau').length ?? 0;

  return (
    <div className="min-h-dvh bg-page md:grid md:grid-cols-[16rem_1fr]">
      <aside className="hidden border-r border-ink/15 bg-paper md:flex md:flex-col">
        <div className="flex h-18 items-center border-b border-ink/12 px-4">
          <Link to="/admin" className="flex items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-tosca-soft">
              <img src="/brand/logo-mark.png" alt="" className="h-6 w-6 object-contain" />
            </span>
            <span className="text-sm font-bold leading-tight text-ink">
              Bilik Kucing
              <span className="block text-xs font-normal text-ink-muted">Panel admin</span>
            </span>
          </Link>
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="Navigasi admin">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 border-l-2 py-2.5 pl-2.5 pr-3 text-sm transition-colors',
                  isActive
                    ? 'border-ink font-bold text-ink'
                    : 'border-transparent text-ink-muted hover:border-ink/25 hover:text-ink',
                )
              }
            >
              <item.icon size={18} />
              <span className="flex-1">{item.label}</span>
              {item.to === '/admin/pengajuan' && newCount > 0 ? (
                <span className="text-xs font-bold tabular-nums text-orange-deep">{newCount}</span>
              ) : null}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-ink/12 p-3 text-xs">
          <p className="px-2 pb-2 text-ink-muted">{user.full_name}</p>
          <button
            type="button"
            onClick={() => void logout()}
            className="flex w-full items-center gap-2 rounded-[10px] px-3 py-2 text-sm font-semibold text-ink hover:bg-cream"
          >
            <LogoutIcon size={18} /> Keluar
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-ink/15 bg-page px-4 sm:px-6 md:h-18">
          <button
            type="button"
            className="grid size-11 place-items-center rounded-[2px] text-ink hover:bg-sand md:hidden"
            aria-label={open ? 'Tutup menu admin' : 'Buka menu admin'}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
          </button>
          <div className="ml-auto flex items-center gap-2">
            {isMockMode ? (
              <span className="hidden items-center gap-1.5 text-xs text-ink-muted sm:inline-flex">
                <span className="size-1.5 rounded-full bg-orange-deep" aria-hidden="true" />
                Mode data contoh
              </span>
            ) : null}
            <Link
              to="/"
              className="text-sm font-semibold text-ink underline decoration-ink/30 underline-offset-[6px] hover:decoration-ink"
            >
              Lihat situs
            </Link>
          </div>
        </header>

        {open ? (
          <div className="border-b border-ink/15 bg-paper p-3 md:hidden">
            <nav className="flex flex-col" aria-label="Navigasi admin ponsel">
              {items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-[10px] px-3 py-3 text-sm font-semibold',
                      isActive
                        ? 'border-ink font-bold text-ink'
                        : 'border-transparent text-ink-muted',
                    )
                  }
                >
                  <item.icon size={18} /> {item.label}
                </NavLink>
              ))}
              <button
                type="button"
                onClick={() => void logout()}
                className="flex items-center gap-3 rounded-[10px] px-3 py-3 text-left text-sm font-semibold text-ink"
              >
                <LogoutIcon size={18} /> Keluar
              </button>
            </nav>
          </div>
        ) : null}

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
