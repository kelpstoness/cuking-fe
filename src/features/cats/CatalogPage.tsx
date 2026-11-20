import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCats } from '@/features/cats/useCats';
import { CatCard } from '@/features/cats/CatCard';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Field';
import { CardSkeletonGrid, EmptyState, ErrorState } from '@/components/ui/States';
import { Pagination } from '@/components/ui/Pagination';
import { PawIcon, SearchIcon } from '@/components/ui/icons';
import type { AgeCategory, CatQuery, CatStatus } from '@/types/domain';

const personalities = ['Ramah', 'Manja', 'Kalem', 'Pemalu', 'Suka Bermain', 'Soliter', 'Vokal', 'Rakus'];

export function CatalogPage() {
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

  const reset = () => setParams(new URLSearchParams(), { replace: true });
  const filterAktif = ['q', 'status', 'gender', 'usia', 'sifat'].some((key) => params.get(key));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="max-w-2xl">
        <h1 className="text-5xl text-brown sm:text-6xl">Kucing di sini</h1>
        <p className="mt-3 text-brown-muted">
          Ada yang siap diadopsi, ada yang tinggal permanen. Cek statusnya dulu.
        </p>
      </header>

      <div className="mt-8 border-y border-brown/15 py-5">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <label htmlFor="cari" className="mb-2 block text-sm font-medium text-brown">
              Cari
            </label>
            <SearchIcon size={18} className="pointer-events-none absolute bottom-4 left-3 text-brown-muted" />
            <input
              id="cari"
              value={query.q}
              onChange={(event) => update('q', event.target.value)}
              placeholder="Nama kucing"
              className="min-h-12 w-full rounded-[var(--radius-field)] border border-brown/25 bg-paper py-3 pl-10 pr-3 text-[0.95rem]"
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
          <span id="sifat-label" className="block text-sm font-medium text-brown">
            Sifat
          </span>
          <div
            role="group"
            aria-labelledby="sifat-label"
            className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto pl-4 pr-6 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
          >
            <button
            type="button"
            onClick={() => update('sifat', 'semua')}
            aria-pressed={!query.personality || query.personality === 'semua'}
            className={
              !query.personality || query.personality === 'semua'
                ? 'min-h-11 rounded-[4px] bg-brown px-3.5 text-xs font-bold text-cream sm:min-h-9'
                : 'min-h-11 rounded-[4px] border border-brown/25 px-3.5 text-xs font-semibold text-brown hover:border-brown/50 sm:min-h-9'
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
                  ? 'min-h-11 rounded-[4px] bg-brown px-3.5 text-xs font-bold text-cream sm:min-h-9'
                  : 'min-h-11 rounded-[4px] border border-brown/25 px-3.5 text-xs font-semibold text-brown hover:border-brown/50 sm:min-h-9'
              }
            >
              {tag}
            </button>
          ))}
            {filterAktif ? (
              <Button variant="ghost" size="sm" onClick={reset} className="ml-auto shrink-0">
                Reset
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-baseline justify-between gap-3">
        <p className="text-sm text-brown-muted" aria-live="polite">
          {cats.isPending
            ? 'Memuat kucing'
            : cats.isError
              ? 'Daftar kucing gagal dimuat'
              : `${cats.data?.total ?? 0} kucing`}
        </p>
      </div>

      <div className="mt-4">
        {cats.isPending ? <CardSkeletonGrid count={6} /> : null}

        {cats.isError ? (
          <ErrorState
            description="Datanya nggak keambil. Cek koneksi, lalu coba lagi."
            onRetry={() => void cats.refetch()}
          />
        ) : null}

        {cats.data && cats.data.items.length === 0 ? (
          <EmptyState
            icon={<PawIcon size={40} />}
            title="Nggak ada yang cocok"
            description="Filter-nya terlalu sempit. Hapus aja, nanti semua kucing muncul."
            action={
              <Button variant="link" onClick={reset}>
                Hapus filter
              </Button>
            }
          />
        ) : null}

        {cats.data && cats.data.items.length > 0 ? (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {cats.data.items.map((cat) => (
                <CatCard key={cat.id} cat={cat} />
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
