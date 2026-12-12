import type { ApplicationStatus, CatStatus } from '@/types/domain';
import { cn } from '@/lib/cn';

/**
 * Status dibaca sebagai teks dengan penanda kecil, bukan pil.
 * Titik hanya dipakai karena memang menandai keadaan, bukan hiasan.
 */

const catDot: Record<CatStatus, string> = {
  Tersedia: 'bg-tosca-deep',
  'Hanya di Kafe': 'bg-orange-deep',
  Diadopsi: 'bg-ink/35',
};

const appDot: Record<ApplicationStatus, string> = {
  Baru: 'bg-orange-deep',
  Ditinjau: 'bg-tosca-deep',
  Diterima: 'bg-tosca-deep',
  Ditolak: 'bg-clay',
  Dikembalikan: 'bg-ink/40',
};

const catChip: Record<CatStatus, string> = {
  Tersedia: 'bg-tosca-soft text-ink',
  'Hanya di Kafe': 'bg-sand text-ink',
  Diadopsi: 'bg-ink/80 text-cream',
};

const catChipDot: Record<CatStatus, string> = {
  Tersedia: 'bg-tosca-deep',
  'Hanya di Kafe': 'bg-orange-deep',
  Diadopsi: 'bg-cream/70',
};

/* Status di atas foto harus terbaca tanpa mengalahkan wajah kucing: satu chip
   kecil di sudut, warnanya mengikuti keadaan. */
export function CatStatusChip({ status }: { status: CatStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[2px] px-2 py-1 text-xs font-bold',
        catChip[status],
      )}
    >
      <span className={cn('size-1.5 rounded-full', catChipDot[status])} aria-hidden="true" />
      {status}
    </span>
  );
}

export function StatusLabel({ status }: { status: CatStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-ink">
      <span className={cn('size-1.5 rounded-full', catDot[status])} aria-hidden="true" />
      {status}
    </span>
  );
}

export function ApplicationStatusLabel({ status }: { status: ApplicationStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-ink">
      <span className={cn('size-1.5 rounded-full', appDot[status])} aria-hidden="true" />
      {status}
    </span>
  );
}

export function TagPill({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center rounded-[2px] border border-ink/20 px-2 py-0.5 text-xs font-medium text-ink">
      {children}
    </span>
  );
}
