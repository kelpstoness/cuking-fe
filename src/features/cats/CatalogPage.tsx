import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCats } from '@/features/cats/useCats';
import { CatCard } from '@/features/cats/CatCard';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Field';
import { CardSkeletonGrid, EmptyState, ErrorState } from '@/components/ui/States';
import { Pagination } from '@/components/ui/Pagination';
import { PageHead } from '@/components/ui/Editorial';
import { CloseIcon, PawIcon, SearchIcon } from '@/components/ui/icons';
import { usePageMeta } from '@/lib/usePageMeta';
import type { AgeCategory, CatQuery, CatStatus } from '@/types/domain';

const personalities = [
  'Ramah',
  'Manja',
  'Kalem',
  'Pemalu',
  'Suka Bermain',
  'Soliter',
  'Vokal',
  'Rakus',
];

export function CatalogPage() {
  usePageMeta(
    'Kucing yang bisa diadopsi, Bilik Kucing',
    'Daftar kucing di Bilik Kucing, Kukusan, Beji, Depok. Saring berdasarkan status, usia, dan sifat, lalu buka profilnya.',
  );

  const [params, setParams] = useSearchParams();

  const query = useMemo<CatQuery>(
    () => ({
      q: params.get('q') ?? '',
      status: (params.get('status') as CatStatus | 'semua') ?? 'semua',
      gender: (params.get('gender') as 'Jantan' | 'Betina' | 'semua') ?? 'semua',
      age_category: (params.get('usia') as AgeCategory | 'semua') ?? 'semua',
      personality: params.get('sifat') ?? 'semua',
      sort: (params.get('urut') as CatQuery['sort']) ?? 'terbaru',
      page: Number(params.get('hal') ?? 1),
      per_page: 6,
    }),
    [params],
  );

  const cats = useCats(query);

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (!value || value === 'semua') next.delete(key);
    else next.set(key, value);
    if (key !== 'hal') next.delete('hal');
    setParams(next, { replace: true });
  };

  const remove = (keys: string[]) => {
    const next = new URLSearchParams(params);
    keys.forEach((key) => next.delete(key));
    next.delete('hal');
    setParams(next, { replace: true });
  };

  const reset = () => setParams(new URLSearchParams(), { replace: true });

  const chips: { label: string; keys: string[] }[] = [];
  if (query.q) chips.push({ label: `"${query.q}"`, keys: ['q'] });
  if (query.status && query.status !== 'semua')
    chips.push({ label: query.status, keys: ['status'] });
  if (query.age_category && query.age_category !== 'semua')
    chips.push({ label: query.age_category, keys: ['usia'] });
  if (query.gender && query.gender !== 'semua')
    chips.push({ label: query.gender, keys: ['gender'] });
  if (query.personality && query.personality !== 'semua')
    chips.push({ label: query.personality, keys: ['sifat'] });

  return (
    <div className="wrap py-10 sm:py-14">
      <PageHead
        label="Katalog kucing"
        title="Kucing di sini"
        description="Ada yang siap diadopsi, ada yang tinggal permanen di kafe. Buka profilnya untuk membaca cerita dan kondisi kesehatannya."
        aside={
          <p className="text-xs text-ink-muted" aria-live="polite">
            {cats.isPending
              ? 'Memuat kucing'
              : cats.isError
                ? 'Gagal dimuat'
                : `${cats.data?.total ?? 0} kucing`}
          </p>
        }
      />

      <div className="mt-10 border border-ink/12 bg-paper p-5 sm:p-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <label htmlFor="cari" className="mb-2 block text-sm font-medium text-ink">
              Cari
            </label>
            <SearchIcon
              size={18}
              className="pointer-events-none absolute bottom-4 left-3 text-ink-muted"
            />
            <input
              id="cari"
              value={query.q}
              onChange={(event) => update('q', event.target.value)}
              placeholder="Nama kucing"
              className="min-h-12 w-full rounded-[var(--radius-field)] border border-ink/25 bg-paper py-3 pl-10 pr-3 text-base"
            />
          </div>

          <Select
            label="Status"
            value={query.status}
            onChange={(event) => update('status', event.target.value)}
          >
            <option value="semua">Semua status</option>
            <option value="Tersedia">Tersedia</option>
            <option value="Hanya di Kafe">Hanya di kafe</option>
            <option value="Diadopsi">Sudah diadopsi</option>
          </Select>

          <Select
            label="Usia"
            value={query.age_category}
            onChange={(event) => update('usia', event.target.value)}
          >
            <option value="semua">Semua usia</option>
            <option value="Kitten">Kitten</option>
            <option value="Dewasa">Dewasa</option>
            <option value="Senior">Senior</option>
          </Select>

          <Select
            label="Urutkan"
            value={query.sort}
            onChange={(event) => update('urut', event.target.value ?? 'terbaru')}
          >
            <option value="terbaru">Terbaru</option>
            <option value="nama">Nama A-Z</option>
          </Select>
        </div>

        <div className="mt-5">
          <span id="sifat-label" className="block text-sm font-medium text-ink">
            Sifat
          </span>
          <div
            role="group"
            aria-labelledby="sifat-label"
            className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
          >
            <button
              type="button"
              onClick={() => update('sifat', 'semua')}
              aria-pressed={!query.personality || query.personality === 'semua'}
              className={
                !query.personality || query.personality === 'semua'
                  ? 'min-h-11 shrink-0 rounded-[2px] bg-ink px-3.5 text-xs font-bold text-cream'
                  : 'min-h-11 shrink-0 rounded-[2px] border border-ink/25 px-3.5 text-xs font-semibold text-ink hover:border-ink/50'
              }
            >
              Semua
            </button>
            {personalities.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => update('sifat', tag)}
                aria-pressed={query.personality === tag}
                className={
                  query.personality === tag
                    ? 'min-h-11 shrink-0 rounded-[2px] bg-ink px-3.5 text-xs font-bold text-cream'
                    : 'min-h-11 shrink-0 rounded-[2px] border border-ink/25 px-3.5 text-xs font-semibold text-ink hover:border-ink/50'
                }
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {chips.length > 0 ? (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-ink/12 pt-4">
            <span className="text-xs text-ink-muted">Filter aktif</span>
            {chips.map((chip) => (
              <button
                key={chip.keys.join('-')}
                type="button"
                onClick={() => remove(chip.keys)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-[2px] bg-tosca-soft px-2.5 text-xs font-semibold text-ink hover:bg-tosca"
              >
                {chip.label}
                <CloseIcon size={12} />
                <span className="sr-only">Hapus filter</span>
              </button>
            ))}
            <Button variant="ghost" size="sm" onClick={reset} className="ml-auto px-0!">
              Reset semua
            </Button>
          </div>
        ) : null}
      </div>

      <div className="mt-8">
        {cats.isPending ? <CardSkeletonGrid count={6} /> : null}

        {cats.isError ? (
          <ErrorState
            description="Data gagal dimuat. Cek koneksi, lalu coba lagi."
            onRetry={() => void cats.refetch()}
          />
        ) : null}

        {cats.data && cats.data.items.length === 0 ? (
          <EmptyState
            icon={<PawIcon size={40} />}
            title="Belum ada yang cocok"
            description="Filter terlalu sempit. Hapus filter untuk melihat semua kucing."
            action={
              <Button variant="link" onClick={reset}>
                Hapus filter
              </Button>
            }
          />
        ) : null}

        {cats.data && cats.data.items.length > 0 ? (
          <>
            <div className="grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {cats.data.items.map((cat) => (
                <CatCard key={cat.id} cat={cat} size="lg" headingLevel="h2" />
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
    </div>
  );
}
