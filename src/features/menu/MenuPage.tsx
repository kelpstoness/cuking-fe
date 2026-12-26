import { useIsAdmin } from '@/features/auth/useIsAdmin';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRightIcon,
  BowlFoodIcon,
  CalendarBlankIcon,
  CoffeeBeanIcon,
  CoffeeIcon,
  CookieIcon,
  ForkKnifeIcon,
  LeafIcon,
  SealPercentIcon,
  StarIcon,
  TicketIcon,
} from '@phosphor-icons/react';
import type { Icon } from '@phosphor-icons/react';
import { useMenus } from '@/features/menu/useMenus';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { api, isMockMode } from '@/lib/api';
import { ButtonLink } from '@/components/ui/Button';
import { FilterChips } from '@/components/ui/FilterChips';
import { PageHead } from '@/components/ui/PageHead';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { parseCatAreaHtm } from '@/lib/catAreaHtm';
import { rupiah, tanggal } from '@/lib/format';
import { usePageMeta } from '@/lib/usePageMeta';
import pageMeta from '@/seo/pages.json';
import { cn } from '@/lib/cn';
import { fadeIn, sizedPhoto } from '@/lib/catPhoto';

/** Kategori diisi bebas admin, jadi ikonnya ditebak dari kata di nama kategori. */
function categoryIcon(category: string): Icon {
  const name = category.toLowerCase();
  if (/espresso|kopi|coffee|latte/.test(name))
    return name.includes('espresso') ? CoffeeBeanIcon : CoffeeIcon;
  if (/tea|teh|fruit|jus|juice|minum/.test(name)) return LeafIcon;
  if (/snack|dessert|waffle|kue|cookie/.test(name)) return CookieIcon;
  if (/makan|food|nasi|pasta/.test(name)) return BowlFoodIcon;
  return ForkKnifeIcon;
}

export function MenuPage() {
  usePageMeta(pageMeta['/menu'].title, pageMeta['/menu'].description);

  const INITIAL_HTM_PROMOS = 4;
  const isAdmin = useIsAdmin();
  const menus = useMenus();
  const settings = useSiteSettings();
  const htm = parseCatAreaHtm(settings.data);
  const catRules = settings.data?.cat_area_rules ?? [];
  const promos = useQuery({ queryKey: ['promos', 'public'], queryFn: () => api.promos.list(true) });
  const [category, setCategory] = useState('Semua');
  const [showAllHtmPromos, setShowAllHtmPromos] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const visibleHtmPromos = htm
    ? showAllHtmPromos
      ? htm.promos
      : htm.promos.slice(0, INITIAL_HTM_PROMOS)
    : [];

  const rows = menus.data ?? [];
  const bestSellers = rows.filter((row) => row.is_best_seller && row.is_available);
  const hasBestSellers = rows.some((row) => row.is_best_seller);
  const categories = [...new Set(rows.map((row) => row.category))];
  const groups =
    category === 'Best seller'
      ? [
          {
            title: 'Best seller',
            items: rows.filter((row) => row.is_best_seller),
          },
        ].filter((group) => group.items.length > 0)
      : categories
          .filter((item) => category === 'Semua' || item === category)
          .map((title) => ({
            title,
            items: rows
              .filter((row) => row.category === title)
              .sort(
                (a, b) => Number(Boolean(b.is_best_seller)) - Number(Boolean(a.is_best_seller)),
              ),
          }));

  return (
    <div className="wrap pt-10 pb-20 sm:pt-14 lg:pb-28">
      <PageHead
        title="Menu dan promo"
        description="Harga di sini sama dengan papan menu di kafe. Bayarnya langsung di kasir."
      />

      {htm ? (
        <section
          id="htm"
          aria-labelledby="judul-htm"
          className="mt-8 scroll-mt-24 rounded-card border border-line bg-white px-5 py-4 sm:px-6 sm:py-5"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-mint text-green">
                <TicketIcon size={20} aria-hidden />
              </span>
              <div>
                <h2 id="judul-htm" className="text-lg leading-snug text-ink sm:text-xl">
                  HTM Catroom Area
                </h2>
                <p className="mt-0.5 text-[15px] leading-relaxed text-body">
                  {htm.note ?? 'Berlaku untuk masuk ke area kucing. Dibayar langsung di kasir.'}
                </p>
                {catRules.length > 0 ? (
                  <Link
                    to="/tentang#aturan-catroom"
                    className="group mt-1 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-green underline-offset-4 hover:underline sm:min-h-8"
                  >
                    Baca aturan masuk Catroom
                    <ArrowRightIcon
                      size={14}
                      weight="bold"
                      aria-hidden
                      className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                    />
                  </Link>
                ) : null}
              </div>
            </div>
            {htm.priceLabel ? (
              <p className="pl-13.5 font-display text-2xl font-extrabold text-ink tabular-nums sm:pl-0 sm:text-right sm:text-3xl">
                {htm.priceLabel}
              </p>
            ) : null}
          </div>
          {htm.promos.length > 0 ? (
            <div className="mt-4 border-t border-line pt-4">
              <p className="text-sm font-semibold text-ink">Paket promo Catroom Area</p>
              <ul className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                {visibleHtmPromos.map((promo, index) => (
                  <li
                    key={`${promo.title}-${index}`}
                    className="flex items-start justify-between gap-4 rounded-control border border-line bg-bone/60 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">{promo.title}</p>
                      {promo.fixedIncludes.length > 0 ? (
                        <p className="mt-0.5 text-sm text-body">
                          {promo.fixedIncludes.join(' + ')}
                        </p>
                      ) : null}
                      {promo.choiceGroups.map((group, groupIndex) => (
                        <p
                          key={`${group.label}-${groupIndex}`}
                          className="mt-0.5 text-sm text-body"
                        >
                          <span className="font-medium text-ink">
                            Pilih {group.pickCount} {group.label}:
                          </span>{' '}
                          {group.options.join(', ')}
                        </p>
                      ))}
                      {promo.note ? <p className="mt-0.5 text-sm text-mute">{promo.note}</p> : null}
                    </div>
                    {promo.priceLabel ? (
                      <div className="shrink-0 text-right tabular-nums">
                        <p className="font-semibold text-ink">{promo.priceLabel}</p>
                        {promo.normalPriceLabel ? (
                          <p className="text-xs text-mute line-through">{promo.normalPriceLabel}</p>
                        ) : null}
                        {promo.savingsLabel ? (
                          <p className="text-xs font-semibold text-green">{promo.savingsLabel}</p>
                        ) : null}
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
              {htm.promos.length > INITIAL_HTM_PROMOS ? (
                <button
                  type="button"
                  onClick={() => setShowAllHtmPromos((prev) => !prev)}
                  className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-green underline underline-offset-4 hover:decoration-2"
                >
                  {showAllHtmPromos
                    ? 'Tampilkan lebih ringkas'
                    : `Lihat semua ${htm.promos.length} paket`}
                </button>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : null}

      {promos.data && promos.data.length > 0 ? (
        <section className="mt-10" aria-label="Promo berjalan">
          <ul className="grid gap-5 md:grid-cols-2">
            {promos.data.map((promo) => (
              <li
                key={promo.id}
                // Di HP kecil gambar di atas teks, supaya judul promo tidak terjepit kolom 8rem.
                className="grid overflow-hidden rounded-card bg-tang min-[440px]:grid-cols-[9rem_1fr] sm:grid-cols-[12rem_1fr]"
              >
                <img
                  src={sizedPhoto(promo.image_url, 480)}
                  alt=""
                  onLoad={fadeIn.onLoad}
                  className={cn(
                    fadeIn.className,
                    'aspect-video w-full object-cover min-[440px]:aspect-auto min-[440px]:h-full',
                  )}
                />
                <div className="self-center p-5">
                  <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
                    <SealPercentIcon size={18} weight="fill" aria-hidden />
                    Promo
                  </p>
                  <h2 className="mt-1 text-xl leading-snug text-ink sm:text-2xl">{promo.title}</h2>
                  <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-ink">
                    <CalendarBlankIcon size={16} aria-hidden />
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

      {bestSellers.length > 0 ? (
        <section className="mt-10" aria-labelledby="judul-best-seller">
          <h2
            id="judul-best-seller"
            className="flex items-center gap-3 text-2xl text-ink sm:text-3xl"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-tang text-ink">
              <StarIcon size={20} weight="fill" aria-hidden />
            </span>
            Menu best seller
          </h2>
          <ul
            className={cn(
              'mt-4 grid gap-4',
              bestSellers.length === 1
                ? 'max-w-md'
                : bestSellers.length === 2
                  ? 'sm:grid-cols-2'
                  : 'sm:grid-cols-2 lg:grid-cols-3',
            )}
          >
            {bestSellers.map((row) => {
              const variants = row.variants ?? [];
              const hasPriceSpread =
                variants.length > 1 && new Set(variants.map((v) => v.price)).size > 1;
              const bestPhoto = row.image_url
                ? sizedPhoto(row.image_url, 640)
                : isMockMode
                  ? '/media/menu/drink-2.webp'
                  : null;
              return (
                <li
                  key={row.id}
                  className="group overflow-hidden rounded-card border border-line bg-white"
                >
                  <div className="relative aspect-4/3 w-full overflow-hidden bg-track">
                    {bestPhoto ? (
                      <img
                        src={bestPhoto}
                        alt={`Foto ${row.name}`}
                        width={640}
                        height={480}
                        loading="lazy"
                        onLoad={fadeIn.onLoad}
                        onError={(event) => {
                          if (isMockMode) {
                            event.currentTarget.src = '/media/menu/drink-2.webp';
                          } else {
                            event.currentTarget.style.display = 'none';
                          }
                        }}
                        className={cn(
                          fadeIn.className,
                          'h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100',
                        )}
                      />
                    ) : (
                      <div className="grid size-full place-items-center text-mute" aria-hidden>
                        <ForkKnifeIcon size={36} weight="duotone" />
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-lg leading-snug text-ink">{row.name}</h3>
                      <span className="shrink-0 font-display text-lg font-extrabold text-ink tabular-nums">
                        {hasPriceSpread ? (
                          <span className="mr-1 font-sans text-xs font-medium text-mute">
                            Mulai
                          </span>
                        ) : null}
                        {rupiah(row.price)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-green">{row.category}</p>
                    {variants.length > 0 ? (
                      <ul className="mt-2.5 flex flex-wrap gap-1.5">
                        {variants.map((variant) => (
                          <li
                            key={variant.label}
                            className="inline-flex items-baseline gap-1.5 rounded-md bg-cream px-2 py-0.5 text-xs tabular-nums"
                          >
                            <span className="text-mute">{variant.label}</span>
                            <span className="font-semibold text-ink">{rupiah(variant.price)}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {row.description ? (
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-body">
                        {row.description}
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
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
              error={menus.error}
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
              {/* Chip kategori ikut menempel di bawah header saat daftar panjang di-scroll. */}
              <div className="sticky top-18 z-20 -mx-5 bg-bone/95 px-5 py-2 backdrop-blur-sm sm:mx-0 sm:px-0">
                <FilterChips
                  label="Kategori menu"
                  options={['Semua', ...(hasBestSellers ? ['Best seller'] : []), ...categories].map(
                    (item) => {
                      const CategoryIcon = item === 'Best seller' ? StarIcon : categoryIcon(item);
                      return {
                        value: item,
                        label: item,
                        icon:
                          item === 'Semua' ? undefined : (
                            <CategoryIcon
                              size={16}
                              weight={item === 'Best seller' ? 'fill' : 'regular'}
                            />
                          ),
                      };
                    },
                  )}
                  value={category}
                  onChange={(value) => {
                    setCategory(value);
                    // Kembali ke awal daftar hanya kalau pengguna sudah menggulir melewatinya.
                    const top = listRef.current?.getBoundingClientRect().top ?? 0;
                    if (top < 0)
                      listRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
                  }}
                />
              </div>
              <div
                ref={listRef}
                key={category}
                className="mt-6 grid scroll-mt-36 animate-fade gap-10"
              >
                {groups.map((group) => {
                  const GroupIcon =
                    group.title === 'Best seller' ? StarIcon : categoryIcon(group.title);
                  return (
                    <section key={group.title}>
                      <h2 className="flex items-center gap-3 text-2xl text-ink sm:text-3xl">
                        <span
                          className={cn(
                            'grid size-10 shrink-0 place-items-center rounded-full',
                            group.title === 'Best seller'
                              ? 'bg-tang text-ink'
                              : 'bg-mint text-green',
                          )}
                        >
                          <GroupIcon
                            size={22}
                            weight={group.title === 'Best seller' ? 'fill' : 'regular'}
                            aria-hidden
                          />
                        </span>
                        {group.title}
                      </h2>
                      <ul className="mt-3">
                        {group.items.map((row) => {
                          const variants = row.variants ?? [];
                          return (
                            <li
                              key={row.id}
                              className={cn(
                                'flex flex-wrap justify-between gap-x-4 gap-y-2 border-t border-line py-3.5 sm:flex-nowrap sm:gap-6',
                                row.image_url ? 'items-center' : 'items-baseline',
                                !row.is_available && 'text-mute',
                              )}
                            >
                              {row.image_url ? (
                                <img
                                  src={sizedPhoto(row.image_url, 200)}
                                  alt=""
                                  loading="lazy"
                                  className={cn(
                                    'size-16 shrink-0 rounded-photo bg-track object-cover sm:size-20',
                                    !row.is_available && 'opacity-60',
                                  )}
                                />
                              ) : null}
                              <span className="min-w-0 flex-1">
                                <span className="font-medium">{row.name}</span>
                                {row.is_best_seller ? (
                                  <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-tang/35 px-2 py-0.5 align-middle text-xs font-semibold text-ink">
                                    <StarIcon size={12} weight="fill" aria-hidden />
                                    Best seller
                                  </span>
                                ) : null}
                                {row.description ? (
                                  <span className="mt-0.5 block text-sm text-mute">
                                    {row.description}
                                  </span>
                                ) : null}
                              </span>
                              {!row.is_available ? (
                                <span className="shrink-0 rounded-full bg-track px-2.5 py-0.5 text-sm font-semibold text-body">
                                  Habis
                                </span>
                              ) : variants.length > 0 ? (
                                <ul
                                  className={cn(
                                    'flex shrink-0 flex-wrap gap-1.5 sm:justify-end',
                                    row.image_url
                                      ? 'w-full pl-20 sm:w-auto sm:pl-0'
                                      : 'w-full sm:w-auto',
                                  )}
                                >
                                  {variants.map((variant) => (
                                    <li
                                      key={variant.label}
                                      className="inline-flex items-baseline gap-1.5 rounded-md bg-cream px-2 py-0.5 text-sm tabular-nums"
                                    >
                                      <span className="text-xs text-mute">{variant.label}</span>
                                      <span className="font-semibold text-ink">
                                        {rupiah(variant.price)}
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <span className="shrink-0 font-semibold tabular-nums">
                                  {rupiah(row.price)}
                                </span>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  );
                })}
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
          {isAdmin ? null : (
            <div className="relative rounded-card bg-primary p-5 sm:p-7 lg:mt-5">
              <img
                src="/illustrations/tuna.webp"
                alt=""
                loading="lazy"
                className="absolute right-4 bottom-full w-36 translate-y-[14%]"
              />
              <h2 className="text-2xl text-ink">Datang rombongan?</h2>
              <p className="mt-2 leading-relaxed text-body">
                Pesan meja dulu untuk sampai 30 orang, lalu konfirmasi ke admin lewat WhatsApp.
              </p>
              <ButtonLink to="/reservasi" variant="light" className="mt-5">
                Reservasi meja
              </ButtonLink>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
