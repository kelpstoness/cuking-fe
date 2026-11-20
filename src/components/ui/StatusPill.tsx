import type { ApplicationStatus, CatStatus } from '@/types/domain';
import { cn } from '@/lib/cn';

const catTone: Record<CatStatus, string> = {
  Tersedia: 'bg-tosca text-brown',
  'Hanya di Kafe': 'bg-sand text-brown',
  Diadopsi: 'bg-brown/85 text-cream',
};

const appTone: Record<ApplicationStatus, string> = {
  Baru: 'bg-orange text-brown',
  Ditinjau: 'bg-sand text-brown',
  Diterima: 'bg-tosca text-brown',
  Ditolak: 'bg-clay/25 text-clay-deep',
  Dikembalikan: 'bg-brown/15 text-brown',
};

export function CatStatusPill({ status }: { status: CatStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold tracking-wide',
        catTone[status],
      )}
    >
      {status}
    </span>
  );
}

export function ApplicationStatusPill({ status }: { status: ApplicationStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold tracking-wide',
        appTone[status],
      )}
    >
      {status}
    </span>
  );
}

export function TagPill({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-tosca-soft px-2.5 py-1 text-xs font-semibold text-tosca-deep">
      {children}
    </span>
  );
}
