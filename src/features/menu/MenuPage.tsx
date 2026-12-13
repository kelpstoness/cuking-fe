import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useMenus } from '@/features/menu/useMenus';
import { api } from '@/lib/api';
import { ButtonLink } from '@/components/ui/Button';
import { FilterChips } from '@/components/ui/FilterChips';
import { PageHead } from '@/components/ui/PageHead';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { rupiah, tanggal } from '@/lib/format';
import { usePageMeta } from '@/lib/usePageMeta';
import { cn } from '@/lib/cn';

export function MenuPage() {
  usePageMeta(
    'Menu dan promo, Bilik Kucing',
    'Menu kopi, teh, makanan, dan dessert Bilik Kucing beserta harganya, plus promo yang sedang berjalan.',
  );

  const menus = useMenus();
  const promos = useQuery({ queryKey: ['promos', 'public'], queryFn: () => api.promos.list(true) });
  const [category, setCategory] = useState('Semua');

  const rows = menus.data ?? [];
  const categories = [...new Set(rows.map((row) => row.category))];
  const groups = categories
    .filter((item) => category === 'Semua' || item === category)
    .map((title) => ({ title, items: rows.filter((row) => row.category === title) }));

  return (
    <div className="wrap pt-10 pb-20 sm:pt-14 lg:pb-28">
      <PageHead
        title="Menu dan promo"
        description="Harga di sini sama dengan papan menu di kafe. Bayarnya langsung di kasir."
      />

      {promos.data && promos.data.length > 0 ? (
        <section className="mt-10" aria-label="Promo berjalan">
          <ul className="grid gap-5 md:grid-cols-2">
            {promos.data.map((promo) => (
              <li
                key={promo.id}
                className="grid grid-cols-[8rem_1fr] overflow-hidden rounded-card bg-tang sm:grid-cols-[12rem_1fr]"
              >
                <img src={promo.image_url} alt="" className="size-full object-cover" />
                <div className="self-center p-5">
                  <h2 className="text-xl leading-snug text-ink sm:text-2xl">{promo.title}</h2>
                  <p className="mt-2 text-sm text-ink">
                    {tanggal(promo.start_date)} sampai {tanggal(promo.end_date)}
                  </p>
                  {promo.description ? (
                    <p className="mt-2 text-[15px] leading-relaxed text-ink">{promo.description}</p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-9 grid grid-cols-[minmax(0,1fr)] items-start gap-x-16 gap-y-28 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div>
          {menus.isPending ? <LoadingState label="Memuat menu" rows={6} /> : null}
          {menus.isError ? (
            <ErrorState
              title="Menu gagal dimuat"
              description="Cek koneksi internetmu, lalu coba lagi."
              onRetry={() => void menus.refetch()}
            />
          ) : null}
          {menus.data && rows.length === 0 ? (
            <EmptyState
              title="Menu belum diisi"
              description="Tanya yang tersedia hari ini lewat WhatsApp."
            />
          ) : null}

          {rows.length > 0 ? (
            <>
              <FilterChips
                label="Kategori menu"
                options={['Semua', ...categories].map((item) => ({ value: item, label: item }))}
                value={category}
                onChange={setCategory}
              />
              <div className="mt-8 grid gap-10">
                {groups.map((group) => (
                  <section key={group.title}>
                    <h2 className="text-2xl text-ink sm:text-3xl">{group.title}</h2>
                    <ul className="mt-3">
                      {group.items.map((row) => (
                        <li
                          key={row.id}
                          className={cn(
                            'flex items-baseline justify-between gap-6 border-t border-line py-3.5',
                            !row.is_available && 'text-mute',
                          )}
                        >
                          <span>
                            <span className="font-medium">{row.name}</span>
                            {row.description ? (
                              <span className="mt-0.5 block text-sm text-mute">
                                {row.description}
                              </span>
                            ) : null}
                          </span>
                          <span className="shrink-0 font-semibold tabular-nums">
                            {row.is_available ? rupiah(row.price) : 'Habis'}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </>
          ) : null}
        </div>

        <aside className="lg:sticky lg:top-24">
          <img
            src="/media/menu/drink-2.webp"
            alt="Kopi di gelas Bilik Kucing"
            loading="lazy"
            className="hidden aspect-4/5 w-full rounded-photo object-cover lg:block"
          />
          <div className="relative rounded-card bg-green p-5 sm:p-7 lg:mt-5">
            <img
              src="/illustrations/tuna.webp"
              alt=""
              loading="lazy"
              className="absolute right-4 bottom-full w-36 translate-y-[14%]"
            />
            <h2 className="text-2xl text-cream">Datang rombongan?</h2>
            <p className="mt-2 leading-relaxed text-mint">
              Pesan meja dulu untuk sampai 30 orang, lalu konfirmasi ke admin lewat WhatsApp.
            </p>
            <ButtonLink to="/reservasi" variant="light" className="mt-5">
              Reservasi meja
            </ButtonLink>
          </div>
        </aside>
      </div>
    </div>
  );
}
