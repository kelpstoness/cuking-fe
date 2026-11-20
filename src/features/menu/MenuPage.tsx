import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useMenus } from '@/features/menu/useMenus';
import { api } from '@/lib/api';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { rupiah, tanggal, waLink } from '@/lib/format';
import { BowlIcon, CalendarIcon, InstagramIcon, WhatsAppIcon } from '@/components/ui/icons';

export function MenuPage() {
  const menus = useMenus();
  const promos = useQuery({ queryKey: ['promos', 'public'], queryFn: () => api.promos.list(true) });
  const settings = useSiteSettings();
  const [category, setCategory] = useState('Semua');

  const categories = useMemo(() => {
    const unique = Array.from(new Set((menus.data ?? []).map((row) => row.category)));
    return ['Semua', ...unique];
  }, [menus.data]);

  const rows = (menus.data ?? []).filter((row) => category === 'Semua' || row.category === category);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="max-w-2xl">
        <h1 className="text-5xl text-brown sm:text-6xl">Menu &amp; promo</h1>
        <p className="mt-3 text-brown-muted">
          Harga mengikuti papan menu di kafe. Semua topping tambahan {rupiah(4000)}. Kalau ada menu yang habis,
          biasanya kami kabari lewat Instagram.
        </p>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <section>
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
                    ? 'min-h-10 rounded-full bg-brown px-4 text-sm font-bold text-cream'
                    : 'min-h-10 rounded-full border border-brown/25 px-4 text-sm font-semibold text-brown hover:bg-paper'
                }
              >
                {item}
              </button>
            ))}
          </div>

          <div className="mt-5">
            {menus.isPending ? <LoadingState label="Memuat menu" rows={5} /> : null}
            {menus.isError ? (
              <ErrorState
                description="Menu gagal dimuat dari server. Coba muat ulang halaman ini."
                onRetry={() => void menus.refetch()}
              />
            ) : null}
            {menus.data ? (
              <ul className="divide-y divide-brown/12 border-y border-brown/12">
                {rows.map((row) => (
                  <li key={row.id} className="flex items-center justify-between gap-4 py-3">
                    <div>
                      <p className="font-semibold text-brown">
                        {row.name}
                        {!row.is_available ? (
                          <span className="ml-2 rounded-full bg-clay/20 px-2 py-0.5 text-xs font-bold text-clay-deep">
                            Habis
                          </span>
                        ) : null}
                      </p>
                      {category === 'Semua' ? (
                        <p className="text-xs text-brown-muted">{row.category}</p>
                      ) : null}
                    </div>
                    <span className="price-tag">{rupiah(row.price)}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {menus.data && rows.length === 0 ? (
              <p className="py-8 text-sm text-brown-muted">Belum ada menu di kategori ini.</p>
            ) : null}
          </div>
        </section>

        <aside className="flex flex-col gap-6">
          <div className="rounded-[var(--radius-card)] border border-brown/15 bg-paper p-5">
            <h2 className="flex items-center gap-2 text-2xl text-brown">
              <CalendarIcon size={20} /> Promo berjalan
            </h2>
            {promos.isPending ? <p className="mt-2 text-sm text-brown-muted">Memuat promo</p> : null}
            {promos.isError ? (
              <p role="alert" className="mt-2 text-sm font-semibold text-clay-deep">
                Promo gagal dimuat.
              </p>
            ) : null}
            {promos.data && promos.data.length === 0 ? (
              <div className="mt-3">
                <p className="text-sm leading-relaxed text-brown">
                  Belum ada promo aktif yang dicatat di website. Promo terbaru biasanya diumumkan di Instagram
                  dan WhatsApp kafe.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  {settings.data ? (
                    <a
                      href={waLink(settings.data.whatsapp_number, 'Halo, ada promo bulan ini?')}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brown underline underline-offset-4"
                    >
                      <WhatsAppIcon size={18} /> Tanya promo lewat WhatsApp
                    </a>
                  ) : null}
                  <a
                    href="https://instagram.com/bilik.kucing"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brown underline underline-offset-4"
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
                    className="aspect-video w-full rounded-[14px] object-cover"
                  />
                  <p className="mt-2 font-semibold text-brown">{promo.title}</p>
                  <p className="text-xs text-brown-muted">
                    {tanggal(promo.start_date)} sampai {tanggal(promo.end_date)}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[var(--radius-card)] bg-tosca-soft p-5">
            <h2 className="flex items-center gap-2 text-2xl text-brown">
              <BowlIcon size={20} /> Reservasi meja
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-brown">
              Meja tidak bisa dipesan dari website. Reservasi lewat WhatsApp, sebutkan tanggal, jam, dan jumlah
              orang.
            </p>
            {settings.data ? (
              <a
                href={waLink(settings.data.whatsapp_number, 'Halo Bilik Kucing, saya mau reservasi meja.')}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] bg-brown px-4 text-sm font-semibold text-cream"
              >
                <WhatsAppIcon size={18} /> Chat WhatsApp
              </a>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <img src="/media/menu/drink-2.webp" alt="Kopi di cup Bilik Kucing" className="arch-frame aspect-3/4 w-full object-cover" />
            <img src="/media/cafe/interior-3.webp" alt="Meja dan kursi di dalam kafe" className="mt-4 aspect-3/4 w-full rounded-[var(--radius-card)] object-cover" />
          </div>
        </aside>
      </div>

      <section className="mt-12 rounded-[var(--radius-card)] border border-brown/15 bg-paper p-6">
        <h2 className="text-2xl text-brown">Soal harga dan porsi</h2>
        <p className="mt-2 text-sm leading-relaxed text-brown-muted">
          Harga di website sama dengan papan menu di kafe. Porsi makanan cukup untuk satu orang, kecuali
          disebut lain. Pembayaran dilakukan di kasir, website ini tidak memproses pembayaran.
        </p>
      </section>
    </div>
  );
}
