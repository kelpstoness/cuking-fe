import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  ArrowClockwiseIcon,
  ArrowRightIcon,
  ClockCounterClockwiseIcon,
} from '@phosphor-icons/react';
import { ButtonLink } from '@/components/ui/Button';
import { PageHead } from '@/components/ui/PageHead';
import { fadeIn, onPhotoError, sizedPhoto } from '@/lib/catPhoto';
import { scoreLabel, tanggal } from '@/lib/format';
import { cn } from '@/lib/cn';
import { api } from '@/lib/api';
import { ACTIVE_TICKET } from '@/types/domain';
import type { LatestScreening } from '@/types/domain';
import { catPath } from '@/lib/catPath';

const yesNo = (value: unknown, yes: string, no: string) => (Number(value) === 1 ? yes : no);

/** Rekomendasi dan jawaban screening terakhir. Dipakai /kuis setelah akun pernah screening. */
export function ScreeningResult({ screening }: { screening: LatestScreening }) {
  const { preferences: p, result, screened_at } = screening;
  // Kunci query sama dengan halaman adopsi, jadi datanya berbagi cache.
  const mine = useQuery({
    queryKey: ['applications', 'mine'],
    queryFn: () => api.applications.mine(),
  });
  const appliedIds = new Set(
    (mine.data ?? []).filter((row) => ACTIVE_TICKET.includes(row.status)).map((row) => row.cat_id),
  );

  // Urutan dari server dipertahankan, tapi kucing yang sudah tidak tersedia
  // sejak screening turun ke belakang supaya tiga teratas masih bisa diajukan.
  const ranked = [...result.recommendations].sort((a, b) => a.rank_order - b.rank_order);
  const top = [
    ...ranked.filter((item) => item.cat.status === 'Tersedia'),
    ...ranked.filter((item) => item.cat.status !== 'Tersedia'),
  ].slice(0, 3);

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
        ['Anak kecil', yesNo(p.has_children, 'Ada', 'Tidak ada')],
        ['Pengalaman', yesNo(p.cat_experience, 'Sudah pernah', 'Belum pernah')],
        ['Rumah kosong', `${p.daily_alone_hours} jam`],
        ['Keramahan', `${p.pref_friendly} dari 5`],
        ['Energi', Number(p.pref_energy) === 2 ? 'Aktif' : 'Tenang'],
        ['Jenis kelamin', p.pref_gender === 'Tidak Ada' ? 'Bebas' : p.pref_gender],
        ['Umur', p.pref_age === 'Tidak Ada' ? 'Bebas' : p.pref_age],
      ];

  return (
    <div className="wrap pt-10 pb-20 sm:pt-14 lg:pb-28">
      <PageHead
        title={`${top[0].cat.name} paling cocok dengan rumahmu`}
        description="Dihitung dari sifat, energi, dan kondisi rumahmu. Pengelola tetap akan ngobrol dulu denganmu."
        aside={
          <ButtonLink to="/kucing?urut=cocok" variant="secondary" className="gap-2">
            Lihat urutan semua kucing
            <ArrowRightIcon size={18} weight="bold" aria-hidden />
          </ButtonLink>
        }
      />

      <ol className="mt-10 grid gap-5">
        {top.map((item, index) => {
          const { cat } = item;
          const first = index === 0;
          return (
            <li
              key={cat.id}
              className={cn(
                'grid animate-rise overflow-hidden rounded-card sm:grid-cols-[15rem_1fr]',
                first
                  ? 'bg-green text-mint shadow-raised lg:grid-cols-[26rem_1fr]'
                  : 'border border-line bg-white text-body',
              )}
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <img
                src={sizedPhoto(cat.photo_url ?? '/illustrations/dusty.webp', first ? 900 : 600)}
                alt={`Foto ${cat.name}`}
                onError={onPhotoError}
                onLoad={fadeIn.onLoad}
                className={cn(
                  fadeIn.className,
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
                {cat.status !== 'Tersedia' && !appliedIds.has(cat.id) ? (
                  <p
                    className={cn(
                      'mt-3 text-[15px] font-semibold',
                      first ? 'text-cream' : 'text-ink',
                    )}
                  >
                    Sudah tidak bisa diajukan, statusnya sekarang {cat.status.toLowerCase()}.
                  </p>
                ) : null}
                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                  {appliedIds.has(cat.id) ? (
                    <ButtonLink to="/akun?tab=pengajuan" variant={first ? 'light' : 'secondary'}>
                      Sudah diajukan, lihat status
                    </ButtonLink>
                  ) : cat.status === 'Tersedia' ? (
                    <ButtonLink to={`/adopsi/${cat.id}`} variant={first ? 'light' : 'secondary'}>
                      Ajukan adopsi
                    </ButtonLink>
                  ) : null}
                  <Link
                    to={catPath(cat)}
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

      <section className="mt-14" aria-labelledby="riwayat-screening">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="riwayat-screening"
              className="flex items-center gap-2.5 text-2xl text-ink sm:text-3xl"
            >
              <ClockCounterClockwiseIcon size={26} className="text-green" aria-hidden />
              Riwayat screening
            </h2>
            <p className="mt-1.5 text-[15px] text-body">
              {screened_at ? `Diisi ${tanggal(screened_at)}. ` : ''}
              Screening ulang akan menggantikan jawaban dan urutan ini.
            </p>
          </div>
          <Link
            to="/kuis?ulang=1"
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-green underline underline-offset-4"
          >
            <ArrowClockwiseIcon size={18} weight="bold" aria-hidden />
            Ulangi screening
          </Link>
        </div>
        {answers.length > 0 ? (
          <dl className="mt-4 grid gap-x-10 text-[15px] sm:grid-cols-2 lg:grid-cols-3">
            {answers.map(([label, value]) => (
              <div key={label} className="border-t border-line py-3.5">
                <dt className="text-mute">{label}</dt>
                <dd className="mt-0.5 font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </section>
    </div>
  );
}
