import type { ApplicationStatus, CatStatus } from '@/types/domain';
import { cn } from '@/lib/cn';

/**
 * Status dibaca sebagai teks dengan penanda kecil, bukan pil.
 * Titik hanya dipakai karena memang menandai keadaan, bukan hiasan.
 */

const catDot: Record<CatStatus, string> = {
  Tersedia: 'bg-tosca-deep',
  'Hanya di Kafe': 'bg-orange-deep',
  Diadopsi: 'bg-brown/35',
};

const appDot: Record<ApplicationStatus, string> = {
  Baru: 'bg-orange-deep',
  Ditinjau: 'bg-tosca-deep',
  Diterima: 'bg-tosca-deep',
  Ditolak: 'bg-clay',
  Dikembalikan: 'bg-brown/40',
};

export function StatusLabel({ status }: { status: CatStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-brown">
      <span className={cn('size-1.5 rounded-full', catDot[status])} aria-hidden="true" />
      {status}
    </span>
  );
}

export function ApplicationStatusLabel({ status }: { status: ApplicationStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-brown">
      <span className={cn('size-1.5 rounded-full', appDot[status])} aria-hidden="true" />
      {status}
    </span>
  );
}

export function TagPill({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center rounded-[4px] border border-brown/20 px-2 py-0.5 text-xs font-medium text-brown">
      {children}
    </span>
  );
}
