import type { ReactNode } from 'react';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';
import { useIsAdmin } from '@/features/auth/useIsAdmin';
import { usePageMeta } from '@/lib/usePageMeta';

function AdminNotice({ to, label }: { to: string; label: string }) {
  usePageMeta('Halaman pengunjung, Bilik Kucing', undefined, { index: false });
  return (
    <div className="wrap py-14">
      <EmptyState
        headingLevel="h1"
        title="Halaman ini untuk pengunjung"
        description="Kamu masuk sebagai admin. Data dari pengunjung dikelola di panel admin."
        action={<ButtonLink to={to}>{label}</ButtonLink>}
      />
    </div>
  );
}

/** Formulir pengunjung diganti arahan ke panel kalau yang membuka adalah admin. */
export function VisitorOnly({
  to,
  label,
  children,
}: {
  to: string;
  label: string;
  children: ReactNode;
}) {
  return useIsAdmin() ? <AdminNotice to={to} label={label} /> : <>{children}</>;
}
