import { Link } from 'react-router-dom';
import { quizStore } from '@/features/quiz/quizStore';
import { ButtonLink } from '@/components/ui/Button';
import { PageHead } from '@/components/ui/PageHead';
import { EmptyState, LoadingState } from '@/components/ui/States';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/features/auth/AuthContext';
import { onPhotoError } from '@/lib/catPhoto';
import { scoreLabel } from '@/lib/format';
import { usePageMeta } from '@/lib/usePageMeta';
import { cn } from '@/lib/cn';

export function ResultPage() {
  const { user } = useAuth();
  const stored = quizStore.read();
  // Hasil di tab ini dipakai dulu. Kalau tab baru atau perangkat lain, ambil
  // hasil terakhir yang disimpan cuking-be untuk akun ini.
  const latest = useQuery({
    queryKey: ['screening', 'latest', user?.id],
    queryFn: () => api.quiz.latest(),
    enabled: !stored?.result && Boolean(user),
  });
  const snapshot = stored?.result ? stored : latest.data;

  usePageMeta(
    'Hasil screening, Bilik Kucing',
    'Kucing yang paling cocok dengan rumahmu, dari jawaban screening Bilik Kucing.',
    { index: false },
  );

  if (!stored?.result && latest.isLoading) {
    return (
      <div className="wrap py-14">
        <h1 className="sr-only">Hasil screening</h1>
        <LoadingState label="Memuat hasil screening" />
      </div>
    );
  }

  if (!snapshot?.result || snapshot.result.recommendations.length === 0) {
    return (
      <div className="wrap py-14 sm:py-20">
        <h1 className="sr-only">Hasil screening</h1>
        <EmptyState
          title="Belum ada hasil screening"
          description="Hasil muncul setelah kamu menjawab semua pertanyaan screening."
          action={<ButtonLink to="/kuis">Mulai screening</ButtonLink>}
        />
      </div>
    );
  }

  const { preferences, result } = snapshot;
  const p = preferences;
  const answers = !p
    ? []
    : [
        ['Tempat tinggal', p.housing_type],
        [
          'Area perawatan',
          (Array.isArray(p.care_location)
            ? p.care_location.join(', ')
            : String(p.care_location ?? '')) || '-',
        ],
        ['Kucing lain', p.existing_cat_count === '0' ? 'Belum ada' : p.existing_cat_count],
        ['Anak kecil', Number(p.has_children) === 1 ? 'Ada' : 'Tidak ada'],
        ['Pengalaman', Number(p.cat_experience) === 1 ? 'Sudah pernah' : 'Belum pernah'],
        ['Rumah kosong', `${p.daily_alone_hours} jam`],
        ['Keramahan', `${p.pref_friendly} dari 5`],
        ['Energi', Number(p.pref_energy) === 2 ? 'Aktif' : 'Tenang'],
        ['Jenis kelamin', p.pref_gender === 'Tidak Ada' ? 'Bebas' : p.pref_gender],
        ['Umur', p.pref_age === 'Tidak Ada' ? 'Bebas' : p.pref_age],
      ];

  return (
    <div className="wrap pt-10 pb-20 sm:pt-14 lg:pb-28">
      <PageHead
        title={`${result.recommendations[0].cat.name} paling cocok dengan rumahmu`}
        description="Dihitung dari sifat, energi, dan kondisi rumahmu. Pengelola tetap akan ngobrol dulu denganmu."
      />

      <ol className="mt-10 grid gap-5">
        {result.recommendations.map((item, index) => {
          const { cat } = item;
          const first = index === 0;
          return (
            <li
              key={cat.id}
              className={cn(
                'grid overflow-hidden rounded-card sm:grid-cols-[15rem_1fr]',
                first
                  ? 'bg-green text-mint shadow-raised lg:grid-cols-[26rem_1fr]'
                  : 'border border-line bg-white text-body',
              )}
            >
              <img
                src={item.cat.photo_url ?? '/illustrations/dusty.webp'}
                alt={`Foto ${cat.name}`}
                onError={onPhotoError}
                className={cn(
                  'h-56 w-full object-cover sm:h-full',
                  first ? 'sm:min-h-80' : 'sm:max-h-64',
                )}
              />
              <div className={cn('flex flex-col justify-center p-5 sm:p-7', first && 'lg:px-12')}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2
                      className={cn(
                        'leading-tight',
                        first ? 'text-4xl text-cream lg:text-5xl' : 'text-3xl text-ink',
                      )}
                    >
                      {cat.name}
                    </h2>
                    <p className="mt-1.5 text-[15px]">
                      {cat.gender}, {cat.age_category}
                    </p>
                  </div>
                  <p
                    className={cn(
                      'shrink-0 rounded-lg px-3.5 py-2 text-center text-xs font-semibold',
                      first ? 'bg-white text-green' : 'bg-green text-white',
                    )}
                  >
                    <span className="block font-display text-2xl leading-tight font-extrabold tabular-nums">
                      {Math.round(item.match_score)}
                    </span>
                    {scoreLabel(item.match_score)}
                  </p>
                </div>
                <p className="mt-4 max-w-xl leading-relaxed">{item.match_reason}</p>
                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                  {cat.status === 'Tersedia' ? (
                    <ButtonLink to={`/adopsi/${cat.id}`} variant={first ? 'light' : 'secondary'}>
                      Ajukan adopsi
                    </ButtonLink>
                  ) : null}
                  <Link
                    to={`/kucing/${cat.id}`}
                    className={cn(
                      'inline-flex min-h-11 items-center font-semibold underline underline-offset-4',
                      first ? 'text-white' : 'text-ink',
                    )}
                  >
                    Baca profilnya
                  </Link>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <section className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl text-ink sm:text-3xl">Jawabanmu</h2>
          <Link
            to="/kuis"
            className="inline-flex min-h-11 items-center font-semibold text-green underline underline-offset-4"
          >
            Ulangi screening
          </Link>
        </div>
        <dl className="mt-4 grid gap-x-10 text-[15px] sm:grid-cols-2 lg:grid-cols-3">
          {answers.map(([label, value]) => (
            <div key={label} className="border-t border-line py-3.5">
              <dt className="text-mute">{label}</dt>
              <dd className="mt-0.5 font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
