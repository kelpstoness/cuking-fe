import { useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { SearchField } from '@/components/ui/Field';
import { FilterChips } from '@/components/ui/FilterChips';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { ConfirmDelete, StatTiles, Toolbar } from '@/features/admin/AdminUI';
import { ReviewRow } from '@/features/admin/ReviewRow';
import { api } from '@/lib/api';
import { useDebounced } from '@/lib/useDebounced';
import type { ScreeningReview, SentimentLabel } from '@/types/domain';

const PER_PAGE = 10;
type Filter = SentimentLabel | 'semua' | 'perlu-dibaca';

export function ScreeningReviews() {
  const [filter, setFilter] = useState<Filter>('semua');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<ScreeningReview | null>(null);
  const term = useDebounced(search.trim());
  const queryClient = useQueryClient();
  const toast = useToast();

  const summary = useQuery({
    queryKey: ['screening-reviews', 'summary'],
    queryFn: () => api.screeningReviews.summary(),
  });
  const reviews = useQuery({
    queryKey: ['screening-reviews', 'list', filter, term, page],
    queryFn: () =>
      api.screeningReviews.list({
        page,
        limit: PER_PAGE,
        search: term || undefined,
        needs_review: filter === 'perlu-dibaca' || undefined,
        sentiment_label: filter === 'semua' || filter === 'perlu-dibaca' ? undefined : filter,
      }),
    placeholderData: keepPreviousData,
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['screening-reviews'] });

  const analyze = useMutation({
    mutationFn: (id: string) => api.screeningReviews.analyze(id),
    onSuccess: () => {
      toast.show('Sentimen dianalisis ulang.');
      void refresh();
    },
    onError: () => toast.show('Analisis gagal. Layanan AI mungkin sedang tidak tersedia.', 'gagal'),
  });
  const remove = useMutation({
    mutationFn: (id: string) => api.screeningReviews.remove(id),
    onSuccess: () => {
      toast.show('Penilaian dihapus.');
      setTarget(null);
      // Baris terakhir di halaman ini hilang: mundur supaya tidak mendarat di halaman kosong.
      if (reviews.data?.items.length === 1 && page > 1) setPage(page - 1);
      void refresh();
    },
    onError: () => toast.show('Penilaian gagal dihapus.', 'gagal'),
  });

  const stats = summary.data;
  const filtered = filter !== 'semua' || term !== '';

  return (
    <>
      {stats && stats.total_reviews > 0 ? (
        <StatTiles
          items={[
            {
              label: 'Rata-rata',
              value: stats.average_rating.toFixed(1).replace('.', ','),
              note: `Dari ${stats.total_reviews} penilaian`,
            },
            { label: 'Positif', value: stats.positive_count },
            { label: 'Netral', value: stats.neutral_count },
            { label: 'Negatif', value: stats.negative_count },
          ]}
        />
      ) : null}

      <Toolbar>
        <FilterChips<Filter>
          label="Sentimen"
          options={[
            { value: 'semua', label: 'Semua' },
            { value: 'Positif', label: 'Positif' },
            { value: 'Netral', label: 'Netral' },
            { value: 'Negatif', label: 'Negatif' },
            { value: 'perlu-dibaca', label: 'Perlu dibaca', count: stats?.needs_review_count },
          ]}
          value={filter}
          onChange={(value) => {
            setFilter(value);
            setPage(1);
          }}
        />
        <SearchField
          label="Cari nama atau isi"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
      </Toolbar>

      {reviews.isPending ? <LoadingState label="Memuat penilaian" /> : null}
      {reviews.isError ? (
        <ErrorState
          description="Penilaian gagal dimuat."
          onRetry={() => void reviews.refetch()}
          error={reviews.error}
        />
      ) : null}
      {reviews.data && reviews.data.items.length === 0 ? (
        <EmptyState
          title={filtered ? 'Tidak ada penilaian yang cocok' : 'Belum ada penilaian'}
          description="Penilaian masuk dari halaman hasil screening, satu kali untuk tiap screening."
        />
      ) : null}

      {reviews.data && reviews.data.items.length > 0 ? (
        <>
          <ul className="rounded-card border border-line bg-white px-5 sm:px-6">
            {reviews.data.items.map((row) => (
              <ReviewRow
                key={row.id}
                name={row.reviewer_name}
                rating={row.rating}
                sentiment={row.sentiment_label}
                createdAt={row.created_at}
                comment={row.comment}
                note={
                  row.needs_review ? 'AI ragu dengan sentimennya. Baca isinya dulu.' : undefined
                }
                analyzing={analyze.isPending}
                onAnalyze={() => analyze.mutate(row.id)}
                onRemove={() => setTarget(row)}
              />
            ))}
          </ul>
          <Pagination
            page={page}
            total={reviews.data.total}
            perPage={PER_PAGE}
            onChange={setPage}
          />
        </>
      ) : null}

      <ConfirmDelete
        open={Boolean(target)}
        title={`Hapus penilaian ${target?.reviewer_name ?? ''}?`}
        description="Penilaian ini hilang dari panel dan ringkasan. Pengguna bisa menilai lagi hasil yang sama."
        busy={remove.isPending}
        onCancel={() => setTarget(null)}
        onConfirm={() => target && remove.mutate(target.id)}
      />
    </>
  );
}
