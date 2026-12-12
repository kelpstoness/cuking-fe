import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useMenus } from '@/features/menu/useMenus';
import { api } from '@/lib/api';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { rupiah, tanggal, waLink } from '@/lib/format';
import { BowlIcon, CalendarIcon, InstagramIcon, WhatsAppIcon } from '@/components/ui/icons';
import { usePageMeta } from '@/lib/usePageMeta';

export function MenuPage() {
  usePageMeta(
    'Menu dan promo, Bilik Kucing',
    'Menu kopi, teh, makanan, dan dessert Bilik Kucing beserta harganya, plus promo yang sedang berjalan.',
  );

  const menus = useMenus();
  const promos = useQuery({ queryKey: ['promos', 'public'], queryFn: () => api.promos.list(true) });
  const settings = useSiteSettings();
  const [category, setCategory] = useState('Semua');

  const categories = useMemo(() => {
    const unique = Array.from(new Set((menus.data ?? []).map((row) => row.category)));
    return ['Semua', ...unique];
  }, [menus.data]);

  const rows = (menus.data ?? []).filter(
    (row) => category === 'Semua' || row.category === category,
  );

  const groups = categories
    .filter((item) => item !== 'Semua')
    .map((item) => ({ title: item, items: rows.filter((row) => row.category === item) }))
    .filter((group) => group.items.length > 0);

  return (
    <div>
      <section className="bg-tosca-deep text-cream">
        <div className="wrap grid gap-8 py-12 md:grid-cols-12 md:items-center md:gap-10 sm:py-16">
          <div className="md:col-span-7">
            <p className="chapter text-cream/75">
              <span className="chapter-num text-sand">03</span>
              Menu
            </p>
            <h1 className="display-hero mt-5 text-cream">Menu dan promo</h1>
            <p className="mt-5 max-w-lg text-lg text-cream/85">
              Kopi, teh, makanan rumahan, dan dessert. Harga di sini sama dengan papan menu di kafe.
            </p>
          </div>
          <div className="md:col-span-5">
            <img
              src="/media/menu/drink-2.webp"
              alt="Kopi di cup Bilik Kucing"
              loading="lazy"
              className="aspect-4/3 w-full rounded-[var(--radius-card)] object-cover"
            />
            <p className="mt-2.5 flex items-baseline justify-between gap-4 border-t border-cream/20 pt-2 text-xs text-cream/75">
              <span>Kopi rumahan</span>
              <span>Bilik Kucing</span>
            </p>
          </div>
        </div>
      </section>

      <div className="wrap py-10 sm:py-14">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <section>
            <div className="sticky top-16 z-20 -mx-4 border-b border-ink/15 bg-page px-4 py-3 sm:mx-0 sm:px-0 md:top-[4.5rem]">
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Kategori menu">
                {categories.map((item) => (
                  <button
                    key={item}
                    type="button"
                    role="tab"
                    aria-selected={category === item}
                    onClick={() => setCategory(item)}
                    className={
                      category === item
                        ? 'min-h-11 rounded-[2px] bg-ink px-4 text-sm font-bold text-cream'
                        : 'min-h-11 rounded-[2px] border border-ink/25 px-4 text-sm font-semibold text-ink hover:border-ink/50'
                    }
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8">
              {menus.isPending ? <LoadingState label="Memuat menu" rows={5} /> : null}
              {menus.isError ? (
                <ErrorState
                  description="Menu gagal dimuat dari server. Coba muat ulang halaman ini."
                  onRetry={() => void menus.refetch()}
                />
              ) : null}

              {menus.data
                ? groups.map((group, groupIndex) => (
                    <section key={group.title} className={groupIndex === 0 ? '' : 'mt-10'}>
                      <h2 className="display-lg text-ink">{group.title}</h2>
                      <ul className="mt-3 border-t border-ink/20">
                        {group.items.map((row) => (
                          <li
                            key={row.id}
                            className="flex items-baseline border-b border-ink/12 py-3.5"
                          >
                            <span
                              className={
                                row.is_available
                                  ? 'text-lg font-semibold text-ink'
                                  : 'text-lg font-semibold text-ink-muted'
                              }
                            >
                              {row.name}
                              {!row.is_available ? (
                                <span className="ml-2 text-xs font-bold text-clay-deep">Habis</span>
                              ) : null}
                            </span>
                            <span className="leader" aria-hidden="true" />
                            <span
                              className={
                                row.is_available
                                  ? 'price font-display text-2xl text-ink'
                                  : 'price font-display text-2xl text-ink-muted'
                              }
                            >
                              {rupiah(row.price)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))
                : null}

              {menus.data && rows.length === 0 ? (
                <p className="py-8 text-sm text-ink-muted">Belum ada menu di kategori ini.</p>
              ) : null}
            </div>

            <p className="mt-6 border-t border-ink/15 pt-3 text-sm text-ink-muted">
              Porsi cukup untuk satu orang, kecuali disebut lain. Bayar di kasir.
            </p>
          </section>

          <aside className="flex flex-col gap-5 self-start lg:sticky lg:top-28">
            <div className="rounded-[var(--radius-card)] border border-ink/12 bg-paper p-5">
              <h2 className="flex items-center gap-2 text-2xl text-ink">
                <CalendarIcon size={20} /> Promo berjalan
              </h2>
              {promos.isPending ? (
                <p className="mt-2 text-sm text-ink-muted">Memuat promo</p>
              ) : null}
              {promos.isError ? (
                <p role="alert" className="mt-2 text-sm font-semibold text-clay-deep">
                  Promo gagal dimuat.
                </p>
              ) : null}
              {promos.data && promos.data.length === 0 ? (
                <div className="mt-3">
                  <p className="text-sm leading-relaxed text-ink">
                    Belum ada promo. Promo baru biasanya diumumkan lewat Instagram dan WhatsApp.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-4">
                    {settings.data ? (
                      <a
                        href={waLink(settings.data.whatsapp_number, 'Halo, ada promo bulan ini?')}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink underline underline-offset-4"
                      >
                        <WhatsAppIcon size={18} /> Tanya promo
                      </a>
                    ) : null}
                    <a
                      href="https://instagram.com/bilik.kucing"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink underline underline-offset-4"
                    >
                      <InstagramIcon size={18} /> @bilik.kucing
                    </a>
                  </div>
                </div>
              ) : null}
              <ul className="mt-4 flex flex-col gap-4">
                {promos.data?.map((promo) => (
                  <li key={promo.id}>
                    <img
                      src={promo.image_url}
                      alt={promo.title}
                      className="aspect-video w-full rounded-[var(--radius-card)] object-cover"
                    />
                    <p className="mt-2 font-semibold text-ink">{promo.title}</p>
                    <p className="text-xs text-ink-muted">
                      {tanggal(promo.start_date)} sampai {tanggal(promo.end_date)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[var(--radius-card)] bg-tosca-soft p-5">
              <h2 className="flex items-center gap-2 text-2xl text-ink">
                <BowlIcon size={20} /> Reservasi meja
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                Meja tidak bisa dipesan dari sini. Chat WhatsApp, sebut tanggal, jam, dan jumlah
                orang.
              </p>
              {settings.data ? (
                <a
                  href={waLink(
                    settings.data.whatsapp_number,
                    'Halo Bilik Kucing, saya mau reservasi meja.',
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] bg-ink px-4 text-sm font-semibold text-cream"
                >
                  <WhatsAppIcon size={18} /> Chat WhatsApp
                </a>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <img
                src="/media/menu/drink-2.webp"
                alt="Kopi di cup Bilik Kucing"
                loading="lazy"
                className="aspect-3/4 w-full rounded-[var(--radius-card)] object-cover"
              />
              <img
                src="/media/cafe/interior-3.webp"
                alt="Meja dan kursi di dalam kafe"
                loading="lazy"
                className="mt-8 aspect-3/4 w-full rounded-[var(--radius-card)] object-cover"
              />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
