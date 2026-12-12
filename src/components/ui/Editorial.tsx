import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Kepala bab bergaya daftar isi: nomor kecil, garis rambut, label, lalu judul.
 * Satu motif yang diulang di semua halaman supaya bagian-bagian terasa satu
 * terbitan, bukan tumpukan seksi.
 */
export function ChapterHead({
  number,
  label,
  title,
  description,
  action,
  titleClassName,
  className,
  id,
}: {
  number?: string;
  label: string;
  title: string;
  description?: string;
  action?: ReactNode;
  titleClassName?: string;
  className?: string;
  id?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-x-8 gap-y-5', className)}>
      <div className="max-w-2xl">
        <p className="chapter">
          {number ? <span className="chapter-num">{number}</span> : null}
          {label}
        </p>
        <h2 id={id} className={cn('display-xl mt-4 text-ink', titleClassName)}>
          {title}
        </h2>
        {description ? (
          <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-muted">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

/**
 * Kepala halaman. Label kecil di atas, judul besar, lalu satu paragraf
 * pengantar. `aside` menampung informasi pendek di kanan pada layar lebar.
 */
export function PageHead({
  label,
  title,
  description,
  aside,
  className,
}: {
  label: string;
  title: string;
  description?: string;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn('border-t border-ink/20 pt-5', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        <p className="text-xs font-semibold text-ink-muted">{label}</p>
        {aside}
      </div>
      <h1 className="display-hero mt-6 max-w-4xl text-ink">{title}</h1>
      {description ? (
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-muted">{description}</p>
      ) : null}
    </header>
  );
}
