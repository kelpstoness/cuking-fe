import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { StarIcon } from '@phosphor-icons/react';
import { api } from '@/lib/api';
import { PageHeader, StatTiles, Toolbar } from '@/features/admin/AdminUI';
import { FilterChips } from '@/components/ui/FilterChips';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { StatusTag } from '@/components/ui/StatusTag';
import { tanggal } from '@/lib/format';
import type { Feedback, SentimentLabel } from '@/types/domain';

const sentiments: SentimentLabel[] = ['Positif', 'Netral', 'Negatif'];

export function AdminFeedbackPage() {
  const [filter, setFilter] = useState<SentimentLabel | 'semua'>('semua');
  const feedback = useQuery({ queryKey: ['feedback'], queryFn: () => api.feedback.list() });
  const all: Feedback[] = feedback.data ?? [];
  const count = (label: SentimentLabel) =>
    all.filter((row) => row.sentiment_label === label).length;
  const rows = filter === 'semua' ? all : all.filter((row) => row.sentiment_label === filter);

  return (
    <div>
      <PageHeader
        title="Ulasan pelanggan"
        description="Masuk dari formulir di halaman Tentang. Tidak ditampilkan di situs publik."
      />

      {all.length > 0 ? (
        <>
          <StatTiles
            items={[
              {
                label: 'Rata-rata',
                value: (all.reduce((total, row) => total + row.rating, 0) / all.length)
                  .toFixed(1)
                  .replace('.', ','),
                note: `Dari ${all.length} ulasan`,
              },
              ...sentiments.map((label) => ({ label, value: count(label) })),
            ]}
          />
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
        </>
      ) : null}

      {feedback.isPending ? <LoadingState label="Memuat ulasan" /> : null}
      {feedback.isError ? (
        <ErrorState description="Ulasan gagal dimuat." onRetry={() => void feedback.refetch()} />
      ) : null}
      {feedback.data && rows.length === 0 ? (
        <EmptyState
          title="Belum ada ulasan"
          description="Ulasan muncul setelah pengunjung mengisi penilaian di halaman Tentang."
        />
      ) : null}

      {rows.length > 0 ? (
        <ul className="rounded-card border border-line bg-white px-5 sm:px-6">
          {rows.map((row) => (
            <li key={row.id} className="border-t border-line py-5 first:border-0">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <p className="font-semibold">{row.customer_name}</p>
                <span
                  role="img"
                  aria-label={`${row.rating} dari 5 bintang`}
                  className="flex text-green"
                >
                  {[1, 2, 3, 4, 5].map((value) => (
                    <StarIcon
                      key={value}
                      size={16}
                      weight={value <= row.rating ? 'fill' : 'regular'}
                    />
                  ))}
                </span>
                {row.sentiment_label ? <StatusTag status={row.sentiment_label} /> : null}
                <span className="text-[13px] text-mute">{tanggal(row.created_at)}</span>
              </div>
              {row.comment ? (
                <p className="mt-2 max-w-3xl leading-relaxed text-body">{row.comment}</p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
