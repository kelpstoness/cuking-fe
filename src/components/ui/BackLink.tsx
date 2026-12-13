import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftIcon } from '@phosphor-icons/react';

export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-body underline-offset-4 hover:text-ink hover:underline"
    >
      <ArrowLeftIcon size={16} aria-hidden /> {children}
    </Link>
  );
}
