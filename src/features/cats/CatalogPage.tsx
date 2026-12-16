import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { SparkleIcon, XIcon } from '@phosphor-icons/react';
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
import { usePageMeta } from '@/lib/usePageMeta';
import pageMeta from '@/seo/pages.json';
import type { AgeCategory, Cat, CatQuery, CatStatus } from '@/types/domain';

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

const grid = 'sm:grid-cols-2 lg:grid-cols-3';
const PER_PAGE = 9;

export function CatalogPage() {
  usePageMeta(pageMeta['/kucing'].title, pageMeta['/kucing'].description);

  const [params, setParams] = useSearchParams();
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
  const canMatch = scores.size > 0;
  // Akun yang sudah screening langsung melihat galeri dari yang paling cocok.
  const sortParam = params.get('urut') as CatQuery['sort'] | null;
  const matching = canMatch && (sortParam ?? 'cocok') === 'cocok';
  const page = Number(params.get('hal') ?? 1);

  const query = useMemo<CatQuery>(
    () => ({
      q: params.get('q') ?? '',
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
    [params, matching, sortParam, page],
  );

  const raw = useCats(query, { enabled: !screening.isLoading });
  const cats = useMemo(() => {
    if (!matching || !raw.data) return raw;
    // Kucing yang ikut dinilai di atas, urut skor. Yang masuk setelah screening di bawah.
    const ranked = [...raw.data.items].sort(
      (a, b) => (scores.get(b.id) ?? -1) - (scores.get(a.id) ?? -1),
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
  }, [raw, matching, scores, page]);
  // Hanya kucing yang bisa diajukan tapi belum ikut dinilai yang diberi label.
  const matchOf = (cat: Cat) => {
    if (!matching) return undefined;
    const score = scores.get(cat.id);
    if (score !== undefined) return score;
    return cat.status === 'Tersedia' ? null : undefined;
  };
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
    setParams(next, { replace: true });
  };

  const reset = () => setParams(new URLSearchParams(), { replace: true });

  const filtered = ['q', 'status', 'usia', 'gender', 'sifat', 'shelter'].some((key) =>
    params.has(key),
  );

  return (
    <div className="wrap pt-10 pb-20 sm:pt-14 lg:pb-28">
      <PageHead
        title="Galeri kucing"
        description="Sebagian bisa kamu adopsi, sebagian tinggal tetap di kafe. Buka profilnya untuk baca cerita dan kondisi kesehatannya."
      />

      <div className="mt-9 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <FilterChips
          label="Status kucing"
          options={statusOptions}
          value={query.status ?? 'semua'}
          onChange={(value) => update('status', value)}
        />
        <SearchField
          label="Cari kucing"
          value={query.q}
          onChange={(event) => update('q', event.target.value)}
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
            setParams(next, { replace: true });
          }}
        >
          {canMatch ? <option value="cocok">Paling cocok untukku</option> : null}
          <option value="terbaru">Terbaru</option>
          <option value="nama">Nama A-Z</option>
        </Select>
      </div>

      {matching ? (
        <p className="mt-6 flex animate-fade items-start gap-3 rounded-control bg-cream px-4 py-3.5 text-[15px] leading-relaxed text-ink">
          <SparkleIcon size={20} weight="fill" className="mt-0.5 shrink-0 text-green" aria-hidden />
          <span>
            Diurutkan dari screening
            {screening.data?.screened_at ? ` ${tanggal(screening.data.screened_at)}` : ''}. Kucing
            yang masuk setelahnya ada di bawah, ditandai belum dinilai.{' '}
            <Link to="/kuis" className="font-semibold text-green underline underline-offset-4">
              Lihat rekomendasiku
            </Link>
          </span>
        </p>
      ) : !screening.data && !screening.isLoading ? (
        <p className="mt-6 flex items-start gap-3 rounded-control border border-line bg-white px-4 py-3.5 text-[15px] leading-relaxed text-body">
          <SparkleIcon size={20} className="mt-0.5 shrink-0 text-green" aria-hidden />
          <span>
            Isi screening, nanti galeri ini bisa diurutkan dari kucing yang paling cocok dengan
            rumahmu.{' '}
            <Link to="/kuis" className="font-semibold text-green underline underline-offset-4">
              Mulai screening
            </Link>
          </span>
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
              <ButtonLink to="/reservasi">Reservasi kunjungan</ButtonLink>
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
              'grid gap-5 transition-opacity duration-200',
              grid,
              cats.isPlaceholderData && 'opacity-55',
            )}
          >
            {cats.data.items.map((cat) => (
              <CatCard key={cat.id} cat={cat} headingLevel="h2" match={matchOf(cat)} />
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
