import { useEffect, useRef, useState } from 'react';
import type { ComponentType } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArticleIcon,
  BooksIcon,
  CalendarDotsIcon,
  CatIcon,
  ChatCircleTextIcon,
  QuestionIcon,
  ClipboardTextIcon,
  CoffeeIcon,
  GearSixIcon,
  HouseLineIcon,
  ListIcon,
  ShieldCheckIcon,
  SignOutIcon,
  SquaresFourIcon,
  TagIcon,
  UsersIcon,
  XIcon,
} from '@phosphor-icons/react';
import type { IconProps } from '@phosphor-icons/react';
import { api, isMockMode } from '@/lib/api';
import { useAuth } from '@/features/auth/AuthContext';
import { useNoIndex } from '@/lib/usePageMeta';
import { initials } from '@/lib/format';
import { cn } from '@/lib/cn';

interface Item {
  to: string;
  label: string;
  icon: ComponentType<IconProps>;
}

const groups: { title: string; items: Item[] }[] = [
  {
    title: 'Operasional',
    items: [
      { to: '/admin', label: 'Dashboard', icon: SquaresFourIcon },
      { to: '/admin/pengajuan', label: 'Pengajuan', icon: ClipboardTextIcon },
      { to: '/admin/reservasi', label: 'Reservasi', icon: CalendarDotsIcon },
      { to: '/admin/kucing', label: 'Kucing', icon: CatIcon },
      { to: '/admin/shelter', label: 'Shelter', icon: HouseLineIcon },
    ],
  },
  {
    title: 'Konten',
    items: [
      { to: '/admin/menu', label: 'Menu', icon: CoffeeIcon },
      { to: '/admin/promo', label: 'Promo', icon: TagIcon },
      { to: '/admin/artikel', label: 'Artikel', icon: ArticleIcon },
      { to: '/admin/ulasan', label: 'Ulasan', icon: ChatCircleTextIcon },
      { to: '/admin/faq', label: 'FAQ', icon: QuestionIcon },
      { to: '/admin/pengetahuan', label: 'Basis pengetahuan', icon: BooksIcon },
    ],
  },
  {
    title: 'Sistem',
    items: [
      { to: '/admin/pengguna', label: 'Pengguna', icon: UsersIcon },
      { to: '/admin/keamanan', label: 'Keamanan', icon: ShieldCheckIcon },
      { to: '/admin/pengaturan', label: 'Pengaturan', icon: GearSixIcon },
    ],
  },
];

function AdminNav({ label }: { label: string }) {
  // Ringkasan dashboard sudah menghitung tiket per status, jadi sidebar tidak perlu
  // mengambil semua tiket di setiap halaman admin.
  const { data } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: () => api.dashboard.summary(),
  });
  const waiting = data
    ? data.adoptions.pending_wa + data.adoptions.scheduled + data.adoptions.interview_done
    : 0;
  // Kuncinya sama dengan kartu "Menunggu konfirmasi" di halaman Reservasi, jadi angkanya
  // ikut berubah begitu admin mengonfirmasi.
  const reservations = useQuery({
    queryKey: ['reservations', 'admin', 'waiting'],
    queryFn: () => api.reservations.list({ status: 'Menunggu Konfirmasi', limit: 1 }),
  });
  const counts: Record<string, number> = {
    '/admin/pengajuan': waiting,
    '/admin/reservasi': reservations.data?.total ?? 0,
  };

  return (
    <nav className="flex flex-col gap-5" aria-label={label}>
      {groups.map((group) => (
        <div key={group.title}>
          <p className="px-3 pb-1 text-xs font-medium text-mute">{group.title}</p>
          {group.items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/admin'}
              className={({ isActive }) =>
                cn(
                  'flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] lg:min-h-10',
                  isActive
                    ? 'bg-primary font-semibold text-ink'
                    : 'font-medium text-body hover:bg-track',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon size={20} aria-hidden />
                  <span className="flex-1">{item.label}</span>
                  {counts[item.to] ? (
                    <span
                      // key berubah ikut angkanya, jadi lencana memantul sekali saat ada yang baru.
                      key={counts[item.to]}
                      className={cn(
                        'animate-bump rounded-full px-2 text-xs leading-5 font-semibold text-ink tabular-nums',
                        isActive ? 'bg-white' : 'bg-tang',
                      )}
                      aria-label={`${counts[item.to]} menunggu`}
                    >
                      {counts[item.to]}
                    </span>
                  ) : null}
                </>
              )}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  );
}

export function AdminLayout() {
  useNoIndex();
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
    // Halaman admin tidak memanggil usePageMeta, jadi judul tab diambil dari menu
    // yang paling cocok dengan alamatnya.
    const match = groups
      .flatMap((group) => group.items)
      .filter(
        (item) =>
          location.pathname === item.to ||
          (item.to !== '/admin' && location.pathname.startsWith(`${item.to}/`)),
      )
      .sort((a, b) => b.to.length - a.to.length)[0];
    document.title = `${match?.label ?? 'Admin'}, Admin Bilik Kucing`;
  }, [location.pathname]);

  // Escape menutup menu dan mengembalikan fokus ke tombolnya.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  if (loading) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <p className="text-body">Memeriksa sesi admin</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/admin/masuk" replace />;
  if (user.role !== 'admin') return <Navigate to="/akun" replace />;

  const account = (
    <div className="flex items-center gap-2.5 border-t border-line pt-3.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-track text-[13px] font-semibold">
        {initials(user.full_name)}
      </span>
      <div className="min-w-0 flex-1 leading-tight">
        <p className="text-sm font-semibold">{user.full_name}</p>
        <p className="mt-0.5 text-[13px] text-mute">Admin</p>
      </div>
      <button
        type="button"
        onClick={() => void logout()}
        aria-label="Keluar"
        title="Keluar"
        className="grid size-11 shrink-0 place-items-center rounded-lg text-body hover:bg-track"
      >
        <SignOutIcon size={20} />
      </button>
    </div>
  );

  const logo = (
    <Link to="/admin" aria-label="Dashboard admin">
      <img
        src="/brand/logo-header-240.webp"
        alt="Bilik Kucing"
        width={240}
        height={108}
        className="h-11 w-auto"
      />
    </Link>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-5 overflow-y-auto border-r border-line bg-white px-4 py-5 lg:flex">
        <div className="px-2">{logo}</div>
        <AdminNav label="Navigasi admin" />
        <div className="mt-auto">{account}</div>
      </aside>

      <header className="sticky top-0 z-30 border-b border-line bg-white lg:hidden">
        <div className="flex h-16 items-center justify-between px-5 md:px-10">
          {logo}
          <button
            ref={toggleRef}
            type="button"
            className="inline-flex min-h-11 items-center gap-2 rounded-control border-[1.5px] border-ink px-4 text-[15px] font-semibold"
            aria-expanded={open}
            aria-controls="menu-admin"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <XIcon size={18} aria-hidden /> : <ListIcon size={18} aria-hidden />}
            {open ? 'Tutup' : 'Menu'}
          </button>
        </div>
        {open ? (
          <div
            id="menu-admin"
            className="absolute inset-x-0 top-full flex max-h-[calc(100dvh-4rem)] flex-col gap-5 overflow-y-auto border-b border-line bg-white px-5 pt-4 pb-5 shadow-raised md:px-10"
          >
            <AdminNav label="Navigasi admin ponsel" />
            {account}
          </div>
        ) : null}
      </header>

      <main className="min-w-0 px-5 pt-7 pb-16 md:px-10 lg:pt-9">
        <p className="mb-5 text-[13px] text-mute">
          {isMockMode ? 'Mode data contoh, perubahan hanya tersimpan di browser ini. ' : null}
          <Link to="/" className="underline underline-offset-4 hover:text-ink">
            Lihat situs
          </Link>
        </p>
        <Outlet />
      </main>
    </div>
  );
}
