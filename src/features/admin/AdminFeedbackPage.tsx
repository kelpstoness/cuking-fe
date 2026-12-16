import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { StarIcon, TrashIcon } from '@phosphor-icons/react';
import { IconButton } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { api } from '@/lib/api';
import { ConfirmDelete, PageHeader, StatTiles, Toolbar } from '@/features/admin/AdminUI';
import { FilterChips } from '@/components/ui/FilterChips';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { StatusTag } from '@/components/ui/StatusTag';
import { tanggal } from '@/lib/format';
import type { Feedback, SentimentLabel } from '@/types/domain';

const sentiments: SentimentLabel[] = ['Positif', 'Netral', 'Negatif'];

export function AdminFeedbackPage() {
  const [filter, setFilter] = useState<SentimentLabel | 'semua'>('semua');
  const feedback = useQuery({ queryKey: ['feedback'], queryFn: () => api.feedback.list() });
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
        <ErrorState
          description="Ulasan gagal dimuat."
          onRetry={() => void feedback.refetch()}
          error={feedback.error}
        />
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
              <div className="mt-3 flex flex-wrap items-center gap-2">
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
                <button
                  type="button"
                  onClick={() => analyze.mutate(row.id)}
                  disabled={analyze.isPending}
                  className="min-h-11 px-2 text-sm font-semibold text-green underline underline-offset-4 disabled:text-mute sm:min-h-9"
                >
                  Analisis ulang
                </button>
                <span className="ml-auto">
                  <IconButton
                    danger
                    label={`Hapus ulasan ${row.customer_name}`}
                    onClick={() => setTarget(row)}
                  >
                    <TrashIcon size={18} />
                  </IconButton>
                </span>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      <ConfirmDelete
        open={Boolean(target)}
        title={`Hapus ulasan ${target?.customer_name ?? ''}?`}
        description="Ulasan ini hilang dari panel dan dari ringkasan rating."
        busy={remove.isPending}
        onCancel={() => setTarget(null)}
        onConfirm={() => target && remove.mutate(target.id)}
      />
    </div>
  );
}
