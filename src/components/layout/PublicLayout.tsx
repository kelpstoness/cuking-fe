import { Outlet } from 'react-router-dom';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { ServerNotice } from '@/components/layout/ServerNotice';
import { ChatWidget } from '@/features/chat/ChatWidget';

export function PublicLayout() {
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
      <ChatWidget />
    </div>
  );
}
