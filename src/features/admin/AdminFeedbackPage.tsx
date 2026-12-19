import { usePaged } from '@/lib/usePaged';
import { Pagination } from '@/components/ui/Pagination';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { ReviewRow } from '@/features/admin/ReviewRow';
import { ScreeningReviews } from '@/features/admin/ScreeningReviews';
import { useToast } from '@/components/ui/Toast';
import { ButtonAnchor } from '@/components/ui/Button';
import { api } from '@/lib/api';
import { ConfirmDelete, PageHeader, StatTiles, Toolbar } from '@/features/admin/AdminUI';
import { FilterChips } from '@/components/ui/FilterChips';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import type { Feedback, SentimentLabel } from '@/types/domain';

// Dasbor tim Data Science (analisis sentimen ulasan Google Maps) di-host terpisah di
// Vercel. Kosongkan VITE_DS_DASHBOARD_URL di env untuk menyembunyikan tombolnya.
const DS_DASHBOARD_URL =
  (import.meta.env.VITE_DS_DASHBOARD_URL as string | undefined) ??
  'https://dashboard-cuking.vercel.app';

const sentiments: SentimentLabel[] = ['Positif', 'Netral', 'Negatif'];

type Source = 'kafe' | 'screening';

export function AdminFeedbackPage() {
  const [params, setParams] = useSearchParams();
  const source: Source = params.get('asal') === 'screening' ? 'screening' : 'kafe';

  return (
    <div>
      <PageHeader
        title="Ulasan"
        description="Ulasan kafe dari halaman Tentang dan penilaian hasil screening. Keduanya tidak tampil di situs publik."
        action={
          DS_DASHBOARD_URL ? (
            <ButtonAnchor href={DS_DASHBOARD_URL} variant="secondary">
              Dasbor sentimen Google Maps
            </ButtonAnchor>
          ) : null
        }
      />
      <Toolbar>
        <FilterChips<Source>
          label="Jenis ulasan"
          options={[
            { value: 'kafe', label: 'Ulasan kafe' },
            { value: 'screening', label: 'Hasil screening' },
          ]}
          value={source}
          onChange={(value) =>
            setParams(value === 'screening' ? { asal: value } : {}, { replace: true })
          }
        />
      </Toolbar>
      {source === 'screening' ? <ScreeningReviews /> : <CafeReviews />}
    </div>
  );
}

function CafeReviews() {
  const [filter, setFilter] = useState<SentimentLabel | 'semua'>('semua');
  const feedback = useQuery({ queryKey: ['feedback', 'list'], queryFn: () => api.feedback.list() });
  const summary = useQuery({
    queryKey: ['feedback', 'summary'],
    queryFn: () => api.feedback.summary(),
  });
  const queryClient = useQueryClient();
  const toast = useToast();
  const [target, setTarget] = useState<Feedback | null>(null);
  const refresh = () => void queryClient.invalidateQueries({ queryKey: ['feedback'] });
  const setSentiment = useMutation({
    mutationFn: ({ id, label }: { id: string; label: SentimentLabel }) =>
      api.feedback.setSentiment(id, label),
    onSuccess: () => {
      toast.show('Sentimen diubah.');
      refresh();
    },
    onError: () => toast.show('Sentimen gagal diubah.', 'gagal'),
  });
  const analyze = useMutation({
    mutationFn: (id: string) => api.feedback.analyze(id),
    onSuccess: () => {
      toast.show('Sentimen dianalisis ulang.');
      refresh();
    },
    onError: () => toast.show('Analisis gagal. Layanan AI mungkin sedang tidak tersedia.', 'gagal'),
  });
  const remove = useMutation({
    mutationFn: (id: string) => api.feedback.remove(id),
    onSuccess: () => {
      toast.show('Ulasan dihapus.');
      setTarget(null);
      refresh();
    },
    onError: () => toast.show('Ulasan gagal dihapus.', 'gagal'),
  });
  const all: Feedback[] = feedback.data ?? [];
  const rows = filter === 'semua' ? all : all.filter((row) => row.sentiment_label === filter);
  const paged = usePaged(rows, filter);
  const stats = summary.data;

  return (
    <>
      {stats && stats.total_reviews > 0 ? (
        <StatTiles
          items={[
            {
              label: 'Rata-rata',
              value: stats.average_rating.toFixed(1).replace('.', ','),
              note: `Dari ${stats.total_reviews} ulasan`,
            },
            { label: 'Positif', value: stats.positive_count },
            { label: 'Netral', value: stats.neutral_count },
            { label: 'Negatif', value: stats.negative_count },
          ]}
        />
      ) : null}
      {all.length > 0 ? (
        <Toolbar>
          <FilterChips<SentimentLabel | 'semua'>
            label="Sentimen"
            options={[
              { value: 'semua', label: 'Semua' },
              ...sentiments.map((value) => ({ value, label: value })),
            ]}
            value={filter}
            onChange={setFilter}
          />
        </Toolbar>
      ) : null}

      {feedback.isPending ? <LoadingState label="Memuat ulasan" /> : null}
      {feedback.isError ? (
        <ErrorState
          description="Ulasan gagal dimuat."
          onRetry={() => void feedback.refetch()}
          error={feedback.error}
        />
      ) : null}
      {feedback.data && rows.length === 0 ? (
        <EmptyState
          title={all.length > 0 ? 'Tidak ada ulasan yang cocok' : 'Belum ada ulasan'}
          description="Ulasan masuk dari halaman Tentang."
        />
      ) : null}

      {rows.length > 0 ? (
        <ul className="rounded-card border border-line bg-white px-5 sm:px-6">
          {paged.items.map((row) => (
            <ReviewRow
              key={row.id}
              name={row.customer_name}
              rating={row.rating}
              sentiment={row.sentiment_label}
              createdAt={row.created_at}
              comment={row.comment}
              analyzing={analyze.isPending}
              onAnalyze={() => analyze.mutate(row.id)}
              onRemove={() => setTarget(row)}
            >
              <label className="sr-only" htmlFor={`sentimen-${row.id}`}>
                Sentimen ulasan {row.customer_name}
              </label>
              <select
                id={`sentimen-${row.id}`}
                value={row.sentiment_label ?? ''}
                onChange={(event) =>
                  setSentiment.mutate({ id: row.id, label: event.target.value as SentimentLabel })
                }
                className="min-h-11 rounded-control border border-field bg-white px-3 text-sm sm:min-h-9"
              >
                <option value="" disabled>
                  Belum ada sentimen
                </option>
                {sentiments.map((label) => (
                  <option key={label}>{label}</option>
                ))}
              </select>
            </ReviewRow>
          ))}
        </ul>
      ) : null}

      <Pagination {...paged.pagination} />

      <ConfirmDelete
        open={Boolean(target)}
        title={`Hapus ulasan ${target?.customer_name ?? ''}?`}
        description="Ulasan ini hilang dari panel dan dari ringkasan rating."
        busy={remove.isPending}
        onCancel={() => setTarget(null)}
        onConfirm={() => target && remove.mutate(target.id)}
      />
    </>
  );
}
