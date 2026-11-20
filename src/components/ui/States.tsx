import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/Button';

export function SectionHeading({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-4', className)}>
      <div className="max-w-2xl">
        <h2 className="text-3xl text-brown sm:text-4xl">{title}</h2>
        {description ? <p className="mt-2 text-brown-muted">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function LoadingState({ label = 'Memuat data', rows = 3 }: { label?: string; rows?: number }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="flex flex-col gap-3">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="h-16 animate-pulse rounded-[var(--radius-card)] bg-tosca-soft"
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export function CardSkeletonGrid({ count = 3 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      <span className="sr-only">Memuat daftar kucing</span>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="card-flat overflow-hidden" aria-hidden="true">
          <div className="aspect-4/3 animate-pulse bg-tosca-soft" />
          <div className="flex flex-col gap-2 p-5">
            <div className="h-5 w-1/2 animate-pulse rounded bg-sand" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-sand" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="card-flat flex flex-col items-center gap-3 px-6 py-14 text-center">
      {icon ? <div className="text-tosca-deep">{icon}</div> : null}
      <h3 className="text-2xl text-brown">{title}</h3>
      <p className="max-w-md text-sm leading-relaxed text-brown-muted">{description}</p>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  title = 'Data gagal dimuat',
  description,
  onRetry,
}: {
  title?: string;
  description: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-[var(--radius-card)] border border-clay/40 bg-[#f9efee] px-6 py-10 text-center"
    >
      <h3 className="text-2xl text-clay-deep">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-brown">{description}</p>
      {onRetry ? (
        <Button variant="outline" className="mt-4" onClick={onRetry}>
          Coba muat ulang
        </Button>
      ) : null}
    </div>
  );
}
