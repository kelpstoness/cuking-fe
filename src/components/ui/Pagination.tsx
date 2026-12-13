import { ArrowLeftIcon, ArrowRightIcon } from '@phosphor-icons/react';
import { IconButton } from '@/components/ui/Button';

export function Pagination({
  page,
  total,
  perPage,
  onChange,
}: {
  page: number;
  total: number;
  perPage: number;
  onChange: (page: number) => void;
}) {
  const lastPage = Math.max(1, Math.ceil(total / perPage));
  if (lastPage <= 1) return null;

  return (
    <nav className="mt-8 flex items-center justify-center gap-4" aria-label="Navigasi halaman">
      <IconButton
        label="Halaman sebelumnya"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <ArrowLeftIcon size={18} />
      </IconButton>
      <p className="text-sm text-body tabular-nums">
        Halaman {page} dari {lastPage}
      </p>
      <IconButton
        label="Halaman berikutnya"
        disabled={page >= lastPage}
        onClick={() => onChange(page + 1)}
      >
        <ArrowRightIcon size={18} />
      </IconButton>
    </nav>
  );
}
