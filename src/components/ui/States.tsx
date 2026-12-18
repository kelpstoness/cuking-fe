import type { ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { ApiError } from '@/types/api';
import { reportCode } from '@/lib/api/errorCodes';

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
        <div key={index} className="shimmer h-16 rounded-card" aria-hidden />
      ))}
    </div>
  );
}

export function CatGridSkeleton({ count = 6, className }: { count?: number; className?: string }) {
  return (
    <div role="status" aria-busy="true" className={cn('grid', className ?? 'gap-5')}>
      <span className="sr-only">Memuat daftar kucing</span>
      {/* Bentuknya sama dengan CatCard supaya tata letak tidak melompat saat data datang. */}
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          aria-hidden
          className="overflow-hidden rounded-card border border-line bg-white"
        >
          <div className="shimmer aspect-5/4" />
          <div className="p-4 sm:p-5">
            <div className="shimmer h-6 w-2/5 rounded" />
            <div className="shimmer mt-2.5 h-4 w-3/5 rounded" />
            <div className="shimmer mt-4 h-3 w-1/3 rounded" />
          </div>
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
  footnote,
}: {
  image: string;
  title: string;
  description: string;
  action?: ReactNode;
  alert?: boolean;
  headingLevel?: 'h1' | 'h2';
  footnote?: string | null;
}) {
  const Heading = headingLevel;
  return (
    <div
      role={alert ? 'alert' : undefined}
      className="flex animate-fade flex-col items-center rounded-card border border-line bg-white px-6 py-10 text-center"
    >
      <img src={image} alt="" className="h-24 w-auto" />
      <Heading className="mt-5 text-2xl text-ink">{title}</Heading>
      <p className="mt-2 max-w-md text-[15px] leading-relaxed text-body">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
      {footnote ? <p className="mt-4 text-xs text-mute">{footnote}</p> : null}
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
  error,
}: {
  title?: string;
  description: string;
  onRetry?: () => void;
  headingLevel?: 'h1' | 'h2';
  /** Error dari query. Untuk error server, kode laporannya ditampilkan supaya bisa dilacak di log. */
  error?: unknown;
}) {
  const code = error instanceof ApiError && error.status >= 500 ? reportCode(error) : null;
  return (
    <StatePanel
      alert
      image="/illustrations/cat-face.webp"
      title={title}
      description={description}
      headingLevel={headingLevel}
      footnote={code ? `Kode laporan: ${code}. Sebutkan kode ini saat menghubungi kafe.` : null}
      action={onRetry ? <Button onClick={onRetry}>Coba lagi</Button> : undefined}
    />
  );
}
