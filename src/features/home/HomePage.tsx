import { Link } from 'react-router-dom';
import { useCats } from '@/features/cats/useCats';
import { CatCard } from '@/features/cats/CatCard';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { useArticles } from '@/features/articles/useArticles';
import { useMenus } from '@/features/menu/useMenus';
import { ButtonLink } from '@/components/ui/Button';
import { CardSkeletonGrid, ErrorState } from '@/components/ui/States';
import { Reveal } from '@/components/ui/Reveal';
import { ClockIcon, InstagramIcon, PawIcon, PinIcon, WhatsAppIcon } from '@/components/ui/icons';
import { rupiah, tanggal, waLink } from '@/lib/format';
import { useParallax } from '@/lib/useParallax';

const menuHighlights = ['Gula Aren', 'Latte', "Mac n' Cheese", 'Churros', 'Lemon Mojito'];

export function HomePage() {
  const settings = useSiteSettings();
  const cats = useCats({ status: 'Tersedia', per_page: 3, sort: 'terbaru' });
  const articles = useArticles();
  const menus = useMenus();
  const heroRef = useParallax(0.04, 26);

  const availableCount = cats.data?.total ?? 0;
  const highlights = (menus.data ?? []).filter((menu) => menuHighlights.includes(menu.name));
  const latestArticles = (articles.data ?? []).slice(0, 2);

  return (
    <div>
      <section className="relative overflow-hidden">
        <img
          src="/illustrations/blob-2.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-10 w-[22rem] opacity-80 sm:-right-16 lg:w-[26rem]"
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-10 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:pt-14">
          <div>
            <h1 className="text-[2.85rem] leading-[1.04] text-brown sm:text-6xl lg:text-[4rem]">
              Kucingnya nyari rumah. Kamu nyari temen?
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-brown sm:text-lg">
              Cat cafe di Beji, Depok, buka sejak 2023. Datang buat ngopi, atau isi kuis dua menit dan bawa
              satu pulang.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink to="/kucing">Lihat kucing</ButtonLink>
              <ButtonLink to="/kuis" variant="secondary">
                Isi kuis
              </ButtonLink>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-2 gap-x-6 gap-y-5 border-t border-brown/15 pt-5 text-sm sm:grid-cols-3">
              <div className="flex gap-2">
                <PawIcon size={18} className="mt-0.5 shrink-0 text-tosca-deep" />
                <div>
                  <dt className="text-brown-muted">Siap diadopsi</dt>
                  <dd className="font-semibold text-brown">
                    {cats.isPending ? '...' : `${availableCount} kucing`}
                  </dd>
                </div>
              </div>
              <div className="flex gap-2">
                <ClockIcon size={18} className="mt-0.5 shrink-0 text-tosca-deep" />
                <div>
                  <dt className="text-brown-muted">Buka</dt>
                  <dd className="font-semibold text-brown">Selasa-Minggu</dd>
                </div>
              </div>
              <div className="flex gap-2">
                <PinIcon size={18} className="mt-0.5 shrink-0 text-tosca-deep" />
                <div>
                  <dt className="text-brown-muted">Lokasi</dt>
                  <dd className="font-semibold text-brown">Kukusan, Beji</dd>
                </div>
              </div>
            </dl>
          </div>

          <div ref={heroRef} className="relative">
            <div className="arch-frame relative z-10 aspect-[5/6] w-full bg-tosca-soft">
              <img
                src={settings.data?.hero_image_url ?? '/media/cafe/hero-people.webp'}
                alt="Pengunjung memangku kucing di ruang utama Bilik Kucing"
                className="size-full object-cover"
              />
            </div>
            <img
              src="/illustrations/tuna.webp"
              alt=""
              aria-hidden="true"
              className="float-slow absolute left-1 top-8 z-20 w-20 rotate-[-8deg] drop-shadow-[0_12px_18px_rgba(81,46,45,0.16)] sm:-left-8 sm:top-10 sm:w-28"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-3xl text-brown sm:text-4xl">Lagi nyari rumah</h2>
              <p className="mt-1 text-brown-muted">Klik kartunya buat baca cerita masing-masing.</p>
            </div>
            <Link
              to="/kucing"
              className="inline-flex min-h-11 items-center rounded-full border border-brown/25 px-4 text-sm font-bold text-brown hover:bg-paper"
            >
              Lihat semua
            </Link>
          </div>
        </Reveal>

        <div className="mt-7">
          {cats.isPending ? <CardSkeletonGrid /> : null}
          {cats.isError ? (
            <ErrorState
              description="Daftar kucing gagal diambil. Coba muat ulang, atau cek Instagram @bilik.kucing."
              onRetry={() => void cats.refetch()}
            />
          ) : null}
          {cats.data && cats.data.items.length === 0 ? (
            <p className="card-flat px-6 py-8 text-center text-brown-muted">
              Minggu ini belum ada yang dibuka. Chat WhatsApp buat masuk daftar tunggu.
            </p>
          ) : null}
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {cats.data?.items.map((cat, index) => (
              <Reveal key={cat.id} delay={index * 70}>
                <CatCard cat={cat} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-[28px] bg-tosca-soft px-6 py-9 sm:px-10">
            <img
              src="/illustrations/blob-1.webp"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -right-16 w-80 opacity-50"
            />
            <div className="relative grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
              <div>
                <h2 className="text-3xl text-brown sm:text-4xl">Cocok atau nggak? Cek dulu.</h2>
                <p className="mt-3 max-w-xl text-brown">
                  Enam pertanyaan soal rumah, waktu luang, sama kebiasaanmu. Hasilnya tiga kucing plus alasan
                  kenapa mereka masuk daftar.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <ButtonLink to="/kuis">Mulai kuis</ButtonLink>
                  <Link
                    to="/tentang"
                    className="text-sm font-bold text-tosca-deep underline decoration-tosca-deep/40 underline-offset-4 hover:decoration-tosca-deep"
                  >
                    Cara adopsinya
                  </Link>
                </div>
              </div>
              <div className="relative flex items-end justify-center gap-3">
                <img src="/illustrations/loki.webp" alt="" aria-hidden="true" className="float-slow w-32 sm:w-40" />
                <div className="mb-3 rounded-[18px] border border-brown/15 bg-paper px-4 py-3 text-sm">
                  <p className="font-bold text-brown">6 pertanyaan</p>
                  <p className="text-brown-muted">sekitar 2 menit</p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <Reveal className="order-2 lg:order-1">
            <h2 className="text-3xl text-brown sm:text-4xl">Papan menu</h2>
            <p className="mt-2 text-brown-muted">Harga sama kayak di kafe. Semua topping 4rb.</p>
            <ul className="mt-6 divide-y divide-brown/12 border-y border-brown/12">
              {highlights.map((menu) => (
                <li key={menu.id} className="flex items-center justify-between gap-4 py-3">
                  <p className="font-semibold text-brown">{menu.name}</p>
                  <span className="price-tag">{rupiah(menu.price)}</span>
                </li>
              ))}
            </ul>
            <ButtonLink to="/menu" variant="outline" className="mt-6">
              Menu lengkap
            </ButtonLink>
          </Reveal>

          <Reveal delay={80} className="order-1 lg:order-2">
            <div className="relative">
              <div className="grid grid-cols-2 gap-4">
                <div className="arch-frame aspect-3/4 bg-tosca-soft">
                  <img
                    src="/media/menu/drink-1.webp"
                    alt="Es kopi di cup Bilik Kucing"
                    className="size-full object-cover"
                  />
                </div>
                <div className="arch-frame mt-8 aspect-3/4 bg-tosca-soft">
                  <img
                    src="/media/menu/drink-3.webp"
                    alt="Minuman dingin di meja kafe"
                    className="size-full object-cover"
                  />
                </div>
              </div>
              <img
                src="/illustrations/micah.webp"
                alt=""
                aria-hidden="true"
                className="absolute -bottom-9 right-0 w-24 rotate-6 sm:w-32"
              />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-3xl text-brown sm:text-4xl">Sebelum bawa pulang</h2>
            <Link
              to="/artikel"
              className="text-sm font-bold text-brown underline decoration-tosca-mid decoration-2 underline-offset-4"
            >
              Semua artikel
            </Link>
          </div>
        </Reveal>
        <div className="mt-6 divide-y divide-brown/12 border-y border-brown/12">
          {latestArticles.map((article, index) => (
            <Reveal key={article.id} delay={index * 60}>
              <article className="grid gap-2 py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
                <p className="text-xs font-semibold text-brown-muted">{tanggal(article.published_at)}</p>
                <div>
                  <h3 className="text-xl text-brown">
                    <Link
                      to={`/artikel/${article.slug}`}
                      className="hover:underline decoration-tosca-mid underline-offset-4"
                    >
                      {article.title}
                    </Link>
                  </h3>
                  <p className="mt-1 text-sm text-brown-muted">{article.excerpt}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <Reveal>
          <div className="card-flat grid gap-8 p-6 sm:p-9 md:grid-cols-[0.85fr_1.15fr] md:items-center">
            <img
              src="/illustrations/maya.webp"
              alt=""
              aria-hidden="true"
              className="mx-auto w-40 sm:w-52"
            />
            <div>
              <h2 className="text-3xl text-brown sm:text-4xl">Mampir dulu</h2>
              <p className="mt-2 text-brown-muted">
                {settings.data?.opening_hours ?? 'Selasa sampai Minggu, Senin tutup'}. Reservasi lewat
                WhatsApp. Kalau mau ketemu kucing tertentu, sebut namanya.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                {settings.data ? (
                  <a
                    href={waLink(settings.data.whatsapp_number, 'Halo Bilik Kucing, saya mau reservasi meja.')}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] bg-brown px-4 text-sm font-semibold text-cream hover:bg-[#3d211f]"
                  >
                    <WhatsAppIcon size={18} /> Reservasi
                  </a>
                ) : null}
                <a
                  href="https://instagram.com/bilik.kucing"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] border border-brown/25 px-4 text-sm font-semibold text-brown hover:bg-cream"
                >
                  <InstagramIcon size={18} /> @bilik.kucing
                </a>
              </div>
              <p className="mt-4 flex items-start gap-2 text-sm text-brown-muted">
                <PinIcon size={18} className="mt-0.5 shrink-0" />
                {settings.data?.address}
              </p>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
