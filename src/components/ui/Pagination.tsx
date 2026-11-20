import { Button } from '@/components/ui/Button';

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
    <nav className="mt-8 flex items-center justify-between gap-3" aria-label="Navigasi halaman">
      <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Sebelumnya
      </Button>
      <p className="text-sm text-brown-muted">
        Halaman {page} dari {lastPage}
      </p>
      <Button variant="outline" size="sm" disabled={page >= lastPage} onClick={() => onChange(page + 1)}>
        Berikutnya
      </Button>
    </nav>
  );
}
