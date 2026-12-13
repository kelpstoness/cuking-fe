import type { ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

export function LoadingState({
  label = 'Memuat data',
  rows = 3,
}: {
  label?: string;
  rows?: number;
}) {
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-3">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="h-16 animate-pulse rounded-card bg-line/70" aria-hidden />
      ))}
    </div>
  );
}

export function CatGridSkeleton({ count = 6, className }: { count?: number; className?: string }) {
  return (
    <div role="status" aria-busy="true" className={cn('grid gap-x-5 gap-y-8', className)}>
      <span className="sr-only">Memuat daftar kucing</span>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} aria-hidden>
          <div className="aspect-4/5 animate-pulse rounded-photo bg-line/70" />
          <div className="mt-3 h-5 w-1/2 animate-pulse rounded bg-line/70" />
          <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-line/70" />
        </div>
      ))}
    </div>
  );
}

function StatePanel({
  image,
  title,
  description,
  action,
  alert,
  headingLevel = 'h2',
}: {
  image: string;
  title: string;
  description: string;
  action?: ReactNode;
  alert?: boolean;
  headingLevel?: 'h1' | 'h2';
}) {
  const Heading = headingLevel;
  return (
    <div
      role={alert ? 'alert' : undefined}
      className="flex flex-col items-center rounded-card border border-line bg-white px-6 py-10 text-center"
    >
      <img src={image} alt="" className="h-24 w-auto" />
      <Heading className="mt-5 text-2xl text-ink">{title}</Heading>
      <p className="mt-2 max-w-md text-[15px] leading-relaxed text-body">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function EmptyState(props: {
  title: string;
  description: string;
  action?: ReactNode;
  headingLevel?: 'h1' | 'h2';
}) {
  return <StatePanel image="/illustrations/dusty.webp" {...props} />;
}

export function ErrorState({
  title = 'Data gagal dimuat',
  description,
  onRetry,
  headingLevel,
}: {
  title?: string;
  description: string;
  onRetry?: () => void;
  headingLevel?: 'h1' | 'h2';
}) {
  return (
    <StatePanel
      alert
      image="/illustrations/cat-face.webp"
      title={title}
      description={description}
      headingLevel={headingLevel}
      action={onRetry ? <Button onClick={onRetry}>Coba lagi</Button> : undefined}
    />
  );
}
