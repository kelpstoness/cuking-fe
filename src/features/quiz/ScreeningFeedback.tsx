import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/Button';
import { FormError, Textarea } from '@/components/ui/Field';
import { StarRating } from '@/components/ui/StarRating';
import { useAuth } from '@/features/auth/AuthContext';
import { api } from '@/lib/api';
import { errorCode, withReportCode } from '@/lib/api/errorCodes';

const ratingLabels: [string, string, string, string, string] = [
  'Tidak pas',
  'Kurang pas',
  'Cukup pas',
  'Pas',
  'Pas sekali',
];

/** Satu penilaian per sesi screening, dicatat di server. Screening ulang membuka formulirnya lagi. */
export function ScreeningFeedback({ preferenceId }: { preferenceId: string }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const reviewKey = ['screening', 'review', user?.id, preferenceId];
  const review = useQuery({
    queryKey: reviewKey,
    queryFn: () => api.screeningReviews.mine(preferenceId),
    enabled: preferenceId !== '',
    staleTime: 5 * 60_000,
    retry: false,
  });
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    // Batas komentar sama dengan createModelReviewSchema di cuking-be.
    if (comment.trim().length < 3) return setError('Tulis alasannya, minimal 3 karakter.');
    setError(null);
    setSending(true);
    try {
      const saved = await api.screeningReviews.create({
        preference_id: preferenceId || undefined,
        rating,
        comment: comment.trim(),
      });
      queryClient.setQueryData(reviewKey, saved);
    } catch (cause) {
      // Sudah dinilai dari tab atau perangkat lain: tampilkan penilaian yang tersimpan.
      if (errorCode(cause) === 'DUPLICATE_MODEL_REVIEW') void review.refetch();
      else setError(withReportCode('Penilaian gagal dikirim. Coba lagi.', cause));
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      aria-label="Penilaian hasil screening"
      className="relative mt-8 overflow-hidden rounded-card bg-primary p-5 pb-22 text-body sm:min-h-40 sm:p-7 sm:pr-60 lg:pr-84"
    >
      {/* Ditambatkan ke tepi bawah, jadi potongannya tetap sama saat kolom alasan terbuka. */}
      <img
        src="/illustrations/micah.webp"
        alt=""
        className="pointer-events-none absolute right-3 -bottom-14 w-32 sm:right-4 sm:-bottom-24 sm:w-56 lg:right-10 lg:-bottom-36 lg:w-72"
      />
      {review.isLoading ? (
        <p>Memuat penilaianmu</p>
      ) : review.data ? (
        <p role="status">
          <span className="font-semibold text-ink">
            Penilaianmu sudah masuk: {review.data.rating} dari 5,{' '}
            {ratingLabels[review.data.rating - 1]?.toLowerCase()}.
          </span>{' '}
          Terima kasih, pengelola akan membacanya.
        </p>
      ) : (
        <form onSubmit={(event) => void send(event)} className="grid gap-5" noValidate>
          <StarRating
            legend="Rekomendasinya pas buatmu?"
            onGreen
            labels={ratingLabels}
            value={rating}
            onChange={(value) => {
              setRating(value);
              setError(null);
            }}
          />
          {/* Isian baru muncul setelah memilih bintang, jadi langkah pertamanya cukup satu klik. */}
          {rating > 0 ? (
            <div className="grid max-w-2xl animate-fade gap-5 rounded-control bg-white p-5 text-ink">
              <Textarea
                label={rating >= 4 ? 'Apa yang terasa pas?' : 'Apa yang kurang pas?'}
                required
                rows={3}
                maxLength={2000}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                hint="Cukup satu kalimat. Penilaian ini tidak memengaruhi pengajuan adopsimu."
              />
              <FormError>{error}</FormError>
              <Button type="submit" busy={sending} className="justify-self-start">
                Kirim penilaian
              </Button>
            </div>
          ) : null}
        </form>
      )}
    </section>
  );
}
