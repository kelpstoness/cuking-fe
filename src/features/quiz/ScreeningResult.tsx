import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '@phosphor-icons/react';
import { ButtonLink } from '@/components/ui/Button';
import { PageHead } from '@/components/ui/PageHead';
import { CatGridSkeleton, ErrorState } from '@/components/ui/States';
import { CatCard } from '@/features/cats/CatCard';
import { useCats } from '@/features/cats/useCats';
import { ScreeningFeedback } from '@/features/quiz/ScreeningFeedback';
import { fadeIn, onPhotoError, sizedPhoto } from '@/lib/catPhoto';
import { tanggal } from '@/lib/format';
import { cn } from '@/lib/cn';
import { api } from '@/lib/api';
import { ACTIVE_TICKET } from '@/types/domain';
import type { LatestScreening, Recommendation } from '@/types/domain';
import { topPicks } from '@/lib/topPicks';
import { catPath } from '@/lib/catPath';

const OTHERS_SHOWN = 9;
const grid = 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3';

const catCount: Record<string, string> = {
  '0': 'Belum ada',
  '1-2': '1 sampai 2 ekor',
  '3-5': '3 sampai 5 ekor',
  '>5': 'Lebih dari 5 ekor',
};
const careArea: Record<string, string> = {
  Indoor: 'Di dalam rumah',
  'Semi-Outdoor': 'Semi luar',
  Outdoor: 'Luar rumah',
};
const yesNo = (value: unknown, yes: string, no: string) => (Number(value) === 1 ? yes : no);
const hours: Record<string, string> = {
  '0-4': '0 sampai 4 jam',
  '5-8': '5 sampai 8 jam',
  '>8': 'Lebih dari 8 jam',
};

function Pick({ item, applied }: { item: Recommendation; applied: boolean }) {
  const { cat, match_reasons: reasons } = item;
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-card border-2 border-green bg-white text-body sm:max-lg:flex-row">
      <img
        src={sizedPhoto(cat.photo_url ?? '/illustrations/dusty.webp', 720)}
        alt={`Foto ${cat.name}`}
        onError={onPhotoError}
        onLoad={fadeIn.onLoad}
        className={cn(
          fadeIn.className,
          'aspect-4/3 w-full object-cover sm:max-lg:aspect-auto sm:max-lg:w-64 sm:max-lg:shrink-0',
        )}
      />
      <div className="flex flex-1 flex-col items-start p-5 sm:p-6">
        <h3 className="text-3xl leading-tight text-ink">{cat.name}</h3>
        <p className="mt-1 text-[15px]">
          {cat.gender}, {cat.age_category}
        </p>
        <div className="mt-3 space-y-1.5 leading-relaxed">
          {reasons.map((reason) => (
            <p key={reason}>{reason}</p>
          ))}
        </div>
        {cat.status !== 'Tersedia' && !applied ? (
          <p className="mt-3 text-[15px] font-semibold text-ink">
            Sudah tidak bisa diajukan, statusnya sekarang {cat.status.toLowerCase()}.
          </p>
        ) : null}
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-5">
          {applied ? (
            <ButtonLink to="/akun?tab=pengajuan" variant="secondary">
              Lihat pengajuanmu
            </ButtonLink>
          ) : cat.status === 'Tersedia' ? (
            <ButtonLink to={`/adopsi/${cat.id}/ajukan`} aria-label={`Ajukan adopsi ${cat.name}`}>
              Ajukan adopsi
            </ButtonLink>
          ) : null}
          <Link
            to={catPath(cat)}
            aria-label={`Baca profilnya, ${cat.name}`}
            className="inline-flex min-h-11 items-center font-semibold text-ink underline underline-offset-4"
          >
            Baca profilnya
          </Link>
        </div>
      </div>
    </article>
  );
}

function AnswerSummary({ screening }: { screening: LatestScreening }) {
  const { preferences: p, screened_at } = screening;
  const groups: { title: string; rows: [string, string][] }[] = !p
    ? []
    : [
        {
          title: 'Kondisi rumahmu',
          rows: [
            ['Jenis hunian', p.housing_type],
            [
              'Ruang gerak kucing',
              [p.care_location ?? []]
                .flat()
                .map((area) => careArea[area] ?? area)
                .join(', ') || '-',
            ],
            [
              'Kucing yang sudah ada',
              catCount[p.existing_cat_count] ?? `${p.existing_cat_count} ekor`,
            ],
            ['Anak kecil di rumah', yesNo(p.has_children, 'Ada', 'Tidak ada')],
            ['Pernah pelihara kucing', yesNo(p.cat_experience, 'Sudah', 'Belum')],
            ['Rumah kosong per hari', hours[p.daily_alone_hours] ?? `${p.daily_alone_hours} jam`],
          ],
        },
        {
          title: 'Kucing yang kamu cari',
          rows: [
            ['Tingkat keramahan', `${p.pref_friendly} dari 5`],
            ['Pembawaan', Number(p.pref_energy) === 2 ? 'Aktif' : 'Tenang'],
            ['Jenis kelamin', p.pref_gender === 'Tidak Ada' ? 'Jantan atau betina' : p.pref_gender],
            ['Umur', p.pref_age === 'Tidak Ada' ? 'Semua umur' : p.pref_age],
          ],
        },
      ];

  return (
    <section className="mt-16 border-t border-line pt-10 lg:mt-20" aria-labelledby="jawaban">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div>
          <h2 id="jawaban" className="text-3xl text-ink sm:text-4xl">
            Jawabanmu
          </h2>
          <p className="mt-2 leading-relaxed text-body">
            {screened_at ? `Diisi ${tanggal(screened_at)}. ` : ''}Kalau diubah, rekomendasinya ikut
            berganti.
          </p>
        </div>
        <ButtonLink to="/kuis?ulang=1" variant="secondary">
          Ubah jawaban
        </ButtonLink>
      </div>
      {groups.length > 0 ? (
        <div className="grid gap-x-14 gap-y-7 mt-6 lg:grid-cols-2">
          {groups.map((group) => (
            <section key={group.title}>
              <h3 className="text-xl text-ink">{group.title}</h3>
              <dl className="mt-2 text-[15px]">
                {group.rows.map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-6 border-t border-line py-2.5 first:border-0"
                  >
                    <dt className="text-body">{label}</dt>
                    <dd className="text-right font-semibold text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function OtherCats({ exclude }: { exclude: string[] }) {
  // Dengan sort, semua halaman ikut diambil, jadi pengurutan status berlaku untuk seluruh kucing.
  const cats = useCats({ status: 'semua', sort: 'terbaru', per_page: 100 });
  const rest = (cats.data?.items ?? [])
    .filter((cat) => !exclude.includes(cat.id))
    .sort((a, b) => Number(b.status === 'Tersedia') - Number(a.status === 'Tersedia'));

  if (cats.data && rest.length === 0) return null;

  return (
    <section className="mt-16 lg:mt-20" aria-labelledby="kucing-lain">
      <h2 id="kucing-lain" className="text-3xl text-ink sm:text-4xl">
        Kucing lainnya
      </h2>
      <p className="mt-2 max-w-xl leading-relaxed text-body">
        Tidak masuk rekomendasi dari jawabanmu, tapi tetap boleh kamu kenali.
      </p>
      <div className="mt-6">
        {cats.isPending ? <CatGridSkeleton className={grid} /> : null}
        {cats.isError ? (
          <ErrorState
            description="Kucing lainnya gagal dimuat. Rekomendasimu di atas tetap bisa dibuka."
            onRetry={() => void cats.refetch()}
            error={cats.error}
          />
        ) : null}
        {rest.length > 0 ? (
          <ul className={grid}>
            {rest.slice(0, OTHERS_SHOWN).map((cat) => (
              <li key={cat.id}>
                <CatCard cat={cat} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {rest.length > OTHERS_SHOWN ? (
        <ButtonLink to="/adopsi" variant="secondary" className="mt-7 gap-2">
          Lihat semua kucing
          <ArrowRightIcon size={18} weight="bold" aria-hidden />
        </ButtonLink>
      ) : null}
    </section>
  );
}

/** Rekomendasi dan jawaban screening terakhir. Dipakai /kuis setelah akun pernah screening. */
export function ScreeningResult({ screening }: { screening: LatestScreening }) {
  // Kunci query sama dengan halaman adopsi, jadi datanya berbagi cache.
  const mine = useQuery({
    queryKey: ['applications', 'mine'],
    queryFn: () => api.applications.mine(),
  });
  const appliedIds = new Set(
    (mine.data ?? []).filter((row) => ACTIVE_TICKET.includes(row.status)).map((row) => row.cat_id),
  );

  const top = topPicks(screening);
  const names = new Intl.ListFormat('id').format(top.map((item) => item.cat.name));

  return (
    <div className="wrap pt-10 pb-20 sm:pt-14 lg:pb-28">
      <PageHead
        title={`Kenalan dulu dengan ${names}`}
        description="Dipilih dari jawaban screening-mu. Kalau mengajukan adopsi, pengelola akan ngobrol denganmu sebelum ada keputusan."
      />
      <section className="mt-12" aria-labelledby="rekomendasi-untukmu">
        <h2 id="rekomendasi-untukmu" className="text-3xl text-ink sm:text-4xl">
          Rekomendasi untukmu
        </h2>
        <ol className="mt-6 grid gap-5 lg:grid-cols-3">
          {top.map((item) => (
            <li key={item.cat.id}>
              <Pick item={item} applied={appliedIds.has(item.cat.id)} />
            </li>
          ))}
        </ol>
      </section>

      {/* Penilaian diminta setelah rekomendasi terbaca, bukan sebelum kartunya terlihat. */}
      <ScreeningFeedback preferenceId={screening.result.preference_id} />
      <OtherCats exclude={top.map((item) => item.cat.id)} />
      <AnswerSummary screening={screening} />
    </div>
  );
}
