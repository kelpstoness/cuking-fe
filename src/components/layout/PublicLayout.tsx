import { Outlet, useLocation } from 'react-router-dom';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { ChatWidget } from '@/features/chat/ChatWidget';
import { ServerNotice } from '@/components/layout/ServerNotice';

const FORM_PATHS =
  /^\/(kuis|reservasi|adopsi|masuk|daftar|verifikasi-email|lupa-password|reset-password)/;

export function PublicLayout() {
  // Di ponsel tombol chat menutupi tombol kirim, jadi halaman formulir tidak memakainya.
  const onForm = FORM_PATHS.test(useLocation().pathname);

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-control focus:bg-green focus:px-4 focus:py-3 focus:font-semibold focus:text-white"
      >
        Lewati ke konten
      </a>
      <SiteHeader />
      <ServerNotice />
      <main id="konten" className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
      <div className={onForm ? 'max-md:hidden' : undefined}>
        <ChatWidget />
      </div>
    </div>
  );
}
