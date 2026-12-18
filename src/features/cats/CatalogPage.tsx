import { quizSteps } from '@/features/quiz/steps';
import { useUrlSearch } from '@/lib/useUrlSearch';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { XIcon } from '@phosphor-icons/react';
import { useIsAdmin } from '@/features/auth/useIsAdmin';
import { useCats } from '@/features/cats/useCats';
import { useScreening } from '@/features/quiz/useScreening';
import { tanggal } from '@/lib/format';
import { CatCard } from '@/features/cats/CatCard';
import { Button, ButtonLink } from '@/components/ui/Button';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { SearchField, Select } from '@/components/ui/Field';
import { FilterChips } from '@/components/ui/FilterChips';
import { CatGridSkeleton, EmptyState, ErrorState } from '@/components/ui/States';
import { Pagination } from '@/components/ui/Pagination';
import { PageHead } from '@/components/ui/PageHead';
import { api, isMockMode } from '@/lib/api';
import { cn } from '@/lib/cn';
import { topPicks } from '@/lib/topPicks';
import { usePageMeta } from '@/lib/usePageMeta';
import pageMeta from '@/seo/pages.json';
import type { AgeCategory, CatQuery, CatStatus } from '@/types/domain';

// Saringan sifat hanya jalan di mode contoh. cuking-be belum punya parameter ini.
const traits = [
  'Ramah',
  'Manja',
  'Kalem',
  'Pemalu',
  'Suka bermain',
  'Soliter',
  'Vokal',
  'Rakus',
  'Ramah anak',
  'Bisa dengan kucing lain',
  'Butuh teman kucing',
  'Aktif',
  'Cocok pemula',
];

const statusOptions: { value: CatStatus | 'semua'; label: string }[] = [
  { value: 'semua', label: 'Semua' },
  { value: 'Tersedia', label: 'Bisa diadopsi' },
  { value: 'Dalam proses', label: 'Dalam proses' },
  { value: 'Hanya di Kafe', label: 'Penghuni kafe' },
  { value: 'Diadopsi', label: 'Sudah diadopsi' },
];

// Dua kolom sejak HP: satu kartu selebar layar membuat delapan kucing butuh gulir panjang.
const grid = 'grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3';
const PER_PAGE = 9;

export function CatalogPage() {
  usePageMeta(pageMeta['/kucing'].title, pageMeta['/kucing'].description);

  const { params, q, typed, search, write, reset } = useUrlSearch();
  const { data: settings } = useSiteSettings();
  const instagram = settings?.instagram_handle?.replace(/^@/, '').trim() || null;
  const screening = useScreening();
  const scores = useMemo(
    () =>
      new Map(
        (screening.data?.result.recommendations ?? []).map((item) => [
          item.cat.id,
          item.match_score,
        ]),
      ),
    [screening.data],
  );
  const topIds = useMemo(
    () => topPicks(screening.data).map((item) => item.cat.id),
    [screening.data],
  );
  const isAdmin = useIsAdmin();
  const canMatch = scores.size > 0 && !isAdmin;
  // Akun yang sudah screening langsung melihat galeri dari yang paling cocok.
  const sortParam = params.get('urut') as CatQuery['sort'] | null;
  const matching = canMatch && (sortParam ?? 'cocok') === 'cocok';
  const page = Number(params.get('hal') ?? 1);

  const query = useMemo<CatQuery>(
    () => ({
      q,
      status: (params.get('status') as CatStatus | 'semua') ?? 'semua',
      gender: (params.get('gender') as 'Jantan' | 'Betina' | 'semua') ?? 'semua',
      age_category: (params.get('usia') as AgeCategory | 'semua') ?? 'semua',
      personality: params.get('sifat') ?? 'semua',
      sort: matching || sortParam === 'cocok' ? 'terbaru' : (sortParam ?? 'terbaru'),
      shelter_id: params.get('shelter') ?? undefined,
      // Urutan kecocokan dihitung di sini, jadi semua kucing diambil sekaligus
      // (cuking-be membatasi 100 per halaman) lalu dipotong per halaman di klien.
      page: matching ? 1 : page,
      per_page: matching ? 100 : PER_PAGE,
    }),
    [params, q, matching, sortParam, page],
  );

  const raw = useCats(query, { enabled: !screening.isLoading });
  const cats = useMemo(() => {
    if (!matching || !raw.data) return raw;
    // Tiga rekomendasi di depan, lalu urut skor. Yang masuk setelah screening di bawah.
    const place = (id: string) => (topIds.includes(id) ? topIds.indexOf(id) : topIds.length);
    const ranked = [...raw.data.items].sort(
      (a, b) => place(a.id) - place(b.id) || (scores.get(b.id) ?? -1) - (scores.get(a.id) ?? -1),
    );
    const start = (page - 1) * PER_PAGE;
    return {
      ...raw,
      data: {
        ...raw.data,
        items: ranked.slice(start, start + PER_PAGE),
        total: ranked.length,
        page,
        per_page: PER_PAGE,
      },
    };
  }, [raw, matching, scores, topIds, page]);
  const shelters = useQuery({
    queryKey: ['shelters'],
    queryFn: () => api.shelters.list(),
    enabled: !isMockMode,
  });
  const shelterOptions = (shelters.data ?? []).filter((row) => row.is_active);

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (!value || value === 'semua') next.delete(key);
    else next.set(key, value);
    if (key !== 'hal') next.delete('hal');
    write(next);
  };

  const filtered = ['q', 'status', 'usia', 'gender', 'sifat', 'shelter'].some((key) =>
    params.has(key),
  );

  return (
    <div className="wrap pt-10 pb-20 sm:pt-14 lg:pb-28">
      <PageHead
        title="Galeri kucing"
        description="Sebagian bisa kamu adopsi, sebagian tinggal tetap di kafe. Buka profilnya untuk baca cerita dan kondisi kesehatannya."
      />

      {!isAdmin && !screening.data && !screening.isLoading ? (
        <section
          aria-labelledby="ajakan-screening"
          className="relative mt-24 flex flex-col justify-between gap-x-12 gap-y-5 rounded-card bg-green p-5 text-mint shadow-raised sm:p-8 lg:mt-10 lg:flex-row lg:items-center lg:pl-52"
        >
          <img
            src="/illustrations/dusty.webp"
            alt=""
            className="absolute right-5 bottom-full w-24 translate-y-[18%] lg:right-auto lg:bottom-0 lg:left-8 lg:w-36 lg:translate-y-0"
          />
          <div className="max-w-xl">
            <h2 id="ajakan-screening" className="text-2xl leading-tight text-cream sm:text-3xl">
              Cari yang paling cocok dengan rumahmu
            </h2>
            <p className="mt-2 leading-relaxed">
              Jawab {quizSteps.length} pertanyaan soal rumah dan kebiasaanmu. Setelah itu galeri ini
              diurutkan dari kucing yang paling cocok.
            </p>
          </div>
          <ButtonLink
            to="/kuis"
            variant="light"
            size="lg"
            className="shrink-0 sm:self-start lg:self-center"
          >
            Mulai screening
          </ButtonLink>
        </section>
      ) : null}

      <div className="mt-9 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <FilterChips
          label="Status kucing"
          options={statusOptions}
          value={query.status ?? 'semua'}
          onChange={(value) => update('status', value)}
        />
        <SearchField
          label="Cari kucing"
          value={typed}
          onChange={(event) => search(event.target.value)}
        />
      </div>

      <div
        className={cn(
          'mt-5 grid grid-cols-2 gap-4 border-t border-line pt-5',
          isMockMode || shelterOptions.length > 1 ? 'lg:grid-cols-4' : 'lg:grid-cols-3',
        )}
      >
        <Select
          label="Usia"
          value={query.age_category}
          onChange={(event) => update('usia', event.target.value)}
        >
          <option value="semua">Semua usia</option>
          <option value="Kitten">Kitten</option>
          {isMockMode ? null : <option value="Remaja">Remaja</option>}
          <option value="Dewasa">Dewasa</option>
          {isMockMode ? <option value="Senior">Senior</option> : null}
        </Select>
        <Select
          label="Jenis kelamin"
          value={query.gender}
          onChange={(event) => update('gender', event.target.value)}
        >
          <option value="semua">Semua</option>
          <option value="Jantan">Jantan</option>
          <option value="Betina">Betina</option>
        </Select>
        {isMockMode ? (
          <Select
            label="Sifat"
            value={query.personality}
            onChange={(event) => update('sifat', event.target.value)}
          >
            <option value="semua">Semua sifat</option>
            {traits.map((trait) => (
              <option key={trait} value={trait}>
                {trait}
              </option>
            ))}
          </Select>
        ) : null}
        {!isMockMode && shelterOptions.length > 1 ? (
          <Select
            label="Asal shelter"
            value={query.shelter_id ?? 'semua'}
            onChange={(event) => update('shelter', event.target.value)}
          >
            <option value="semua">Semua shelter</option>
            {shelterOptions.map((row) => (
              <option key={row.id} value={row.id}>
                {row.name}
              </option>
            ))}
          </Select>
        ) : null}
        <Select
          label="Urutkan"
          value={matching ? 'cocok' : query.sort}
          onChange={(event) => {
            const next = new URLSearchParams(params);
            next.set('urut', event.target.value);
            next.delete('hal');
            write(next);
          }}
        >
          {canMatch ? <option value="cocok">Paling cocok untukku</option> : null}
          <option value="terbaru">Terbaru</option>
          <option value="nama">Nama A-Z</option>
        </Select>
      </div>

      {matching ? (
        <p className="mt-6 animate-fade text-[15px] leading-relaxed text-body">
          Diurutkan dari jawaban screening
          {screening.data?.screened_at ? ` ${tanggal(screening.data.screened_at)}` : 'mu'}.{' '}
          <Link to="/kuis" className="font-semibold text-green underline underline-offset-4">
            Lihat rekomendasimu
          </Link>
        </p>
      ) : null}

      <div className="mt-6 mb-5 flex min-h-11 items-center justify-between gap-4">
        <p className="text-[15px] text-body" aria-live="polite">
          {cats.data ? (
            <>
              <span className="font-semibold text-ink tabular-nums">{cats.data.total}</span>{' '}
              {filtered ? 'kucing cocok dengan saringanmu' : 'kucing di galeri'}
            </>
          ) : null}
        </p>
        {filtered ? (
          <Button variant="ghost" className="animate-fade gap-1.5 px-0!" onClick={reset}>
            <XIcon size={16} weight="bold" aria-hidden />
            Hapus saringan
          </Button>
        ) : null}
      </div>

      {cats.isPending ? <CatGridSkeleton className={grid} /> : null}
      {cats.isError ? (
        <ErrorState
          description="Cek koneksi internetmu, lalu coba lagi."
          onRetry={() => void cats.refetch()}
          error={cats.error}
        />
      ) : null}
      {cats.data && cats.data.items.length === 0 && filtered ? (
        <EmptyState
          title="Belum ada kucing yang cocok"
          description="Coba longgarkan saringannya, misalnya usia atau sifat."
          action={
            <Button variant="secondary" onClick={reset}>
              Hapus saringan
            </Button>
          }
        />
      ) : null}
      {/* Galeri benar-benar kosong (bukan karena saringan): jangan suruh pengunjung mengubah saringan. */}
      {cats.data && cats.data.items.length === 0 && !filtered ? (
        <EmptyState
          title="Kucingnya sedang kami data"
          description="Profil kucing yang bisa diadopsi belum dipasang. Kamu tetap bisa main ke kafe dan kenalan langsung dengan mereka."
          action={
            <div className="flex flex-wrap justify-center gap-2.5">
              {isAdmin ? null : <ButtonLink to="/reservasi">Reservasi kunjungan</ButtonLink>}
              {instagram ? (
                <a
                  href={`https://instagram.com/${instagram}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-green underline underline-offset-4"
                >
                  Kabar terbaru di Instagram
                </a>
              ) : null}
            </div>
          }
        />
      ) : null}
      {cats.data && cats.data.items.length > 0 ? (
        <>
          {/* Saat saringan berganti, daftar lama meredup sampai hasil baru datang. */}
          <div
            aria-busy={cats.isPlaceholderData}
            className={cn(
              'grid transition-opacity duration-200',
              grid,
              cats.isPlaceholderData && 'opacity-55',
            )}
          >
            {cats.data.items.map((cat) => (
              <CatCard
                key={cat.id}
                cat={cat}
                headingLevel="h2"
                dense
                recommended={canMatch && topIds.includes(cat.id)}
              />
            ))}
          </div>
          <Pagination
            page={cats.data.page}
            total={cats.data.total}
            perPage={cats.data.per_page}
            onChange={(page) => update('hal', String(page))}
          />
        </>
      ) : null}
    </div>
  );
}
