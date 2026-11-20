import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api, isMockMode } from '@/lib/api';
import { useAuth } from '@/features/auth/AuthContext';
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
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { data: applications } = useQuery({
    queryKey: ['applications', 'Baru'],
    queryFn: () => api.applications.list('Baru'),
    enabled: Boolean(user),
  });

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  if (loading) {
    return (
      <div className="grid min-h-dvh place-items-center bg-cream">
        <p className="text-sm text-brown-muted">Memeriksa sesi admin</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/admin/masuk" replace state={{ from: location.pathname }} />;
  if (user.role === 'adopter') return <Navigate to="/akun" replace />;

  const newCount = applications?.length ?? 0;

  return (
    <div className="min-h-dvh bg-cream md:grid md:grid-cols-[16rem_1fr]">
      <aside className="hidden border-r border-brown/15 bg-brown text-cream md:flex md:flex-col">
        <div className="flex h-18 items-center border-b border-cream/15 px-4">
          <Link to="/admin" className="flex items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-cream">
              <img src="/brand/logo-mark.png" alt="" className="h-6 w-6 object-contain" />
            </span>
            <span className="text-sm font-bold leading-tight text-cream">
              Bilik Kucing
              <span className="block text-[0.65rem] font-normal text-cream/60">Panel admin</span>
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
                  'flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-semibold transition-colors',
                  isActive ? 'bg-cream text-brown' : 'text-cream/85 hover:bg-cream/10',
                )
              }
            >
              <item.icon size={18} />
              <span className="flex-1">{item.label}</span>
              {item.to === '/admin/pengajuan' && newCount > 0 ? (
                <span className="rounded-full bg-orange px-2 py-0.5 text-xs font-bold text-brown">
                  {newCount}
                </span>
              ) : null}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-cream/15 p-3 text-xs">
          <p className="px-2 pb-2 text-cream/70">{user.full_name}</p>
          <button
            type="button"
            onClick={() => void logout()}
            className="flex w-full items-center gap-2 rounded-[10px] px-3 py-2 text-sm font-semibold text-cream/85 hover:bg-cream/10"
          >
            <LogoutIcon size={18} /> Keluar
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-brown/15 bg-cream px-4 sm:px-6 md:h-18">
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full text-brown hover:bg-sand md:hidden"
            aria-label={open ? 'Tutup menu admin' : 'Buka menu admin'}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
          </button>
          <p className="hidden text-sm font-semibold text-brown-muted md:block">Panel admin</p>
          <div className="ml-auto flex items-center gap-2">
            {isMockMode ? (
              <span className="hidden rounded-full bg-sand px-3 py-1 text-xs font-semibold text-brown-muted sm:inline">
                Mode data contoh
              </span>
            ) : null}
            <Link
              to="/"
              className="rounded-full border border-brown/25 px-3 py-2 text-sm font-semibold text-brown hover:bg-paper"
            >
              Lihat situs
            </Link>
          </div>
        </header>

        {open ? (
          <div className="border-b border-brown/15 bg-paper p-3 md:hidden">
            <nav className="flex flex-col" aria-label="Navigasi admin ponsel">
              {items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-[10px] px-3 py-3 text-sm font-semibold',
                      isActive ? 'bg-tosca-soft text-tosca-deep' : 'text-brown',
                    )
                  }
                >
                  <item.icon size={18} /> {item.label}
                </NavLink>
              ))}
              <button
                type="button"
                onClick={() => void logout()}
                className="flex items-center gap-3 rounded-[10px] px-3 py-3 text-left text-sm font-semibold text-brown"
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
