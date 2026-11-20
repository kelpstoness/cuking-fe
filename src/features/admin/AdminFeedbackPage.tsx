import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { PageHeader } from '@/features/admin/AdminUI';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { StarIcon } from '@/components/ui/icons';
import { tanggal } from '@/lib/format';

const tone: Record<string, string> = {
  Positif: 'bg-tosca text-brown',
  Netral: 'bg-sand text-brown',
  Negatif: 'bg-clay/25 text-clay-deep',
};

export function AdminFeedbackPage() {
  const feedback = useQuery({ queryKey: ['feedback'], queryFn: () => api.feedback.list() });
  const rows = feedback.data ?? [];
  const average = rows.length ? rows.reduce((total, row) => total + row.rating, 0) / rows.length : null;

  return (
    <div>
      <PageHeader
        title="Ulasan pelanggan"
        description="Masuk dari form di halaman Tentang. Ulasan tidak ditampilkan di halaman publik."
      />

      {rows.length > 0 && average !== null ? (
        <div className="mb-5 flex flex-wrap items-center gap-4 rounded-[var(--radius-card)] bg-tosca-soft px-5 py-4">
          <p className="text-3xl text-brown tabular-nums">{average.toFixed(1)}</p>
          <div>
            <p className="text-sm font-semibold text-brown">Rata-rata dari {rows.length} ulasan</p>
            <p className="text-xs text-brown-muted">
              Positif {rows.filter((row) => row.sentiment_label === 'Positif').length} · Netral{' '}
              {rows.filter((row) => row.sentiment_label === 'Netral').length} · Negatif{' '}
              {rows.filter((row) => row.sentiment_label === 'Negatif').length}
            </p>
          </div>
        </div>
      ) : null}

      {feedback.isPending ? <LoadingState label="Memuat ulasan" rows={3} /> : null}
      {feedback.isError ? <ErrorState description="Ulasan gagal dimuat." onRetry={() => void feedback.refetch()} /> : null}
      {feedback.data && rows.length === 0 ? (
        <EmptyState
          icon={<StarIcon size={34} />}
          title="Belum ada ulasan"
          description="Ulasan muncul setelah pengunjung mengisi form penilaian di halaman Tentang."
        />
      ) : null}

      {rows.length > 0 ? (
        <ul className="divide-y divide-brown/12 border-y border-brown/12">
          {rows.map((row) => (
            <li key={row.id} className="py-4">
              <div className="flex flex-wrap items-center gap-3">
                <p className="font-semibold text-brown">{row.customer_name}</p>
                <span className="flex items-center gap-0.5 text-orange-deep" aria-label={`${row.rating} dari 5 bintang`}>
                  {Array.from({ length: 5 }).map((_, index) => (
                    <StarIcon key={index} size={14} className={index < row.rating ? '' : 'text-brown/20'} />
                  ))}
                </span>
                {row.sentiment_label ? (
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${tone[row.sentiment_label]}`}>
                    {row.sentiment_label}
                  </span>
                ) : null}
                <span className="text-xs text-brown-muted">{tanggal(row.created_at)}</span>
              </div>
              {row.comment ? <p className="mt-1.5 text-sm text-brown">{row.comment}</p> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
