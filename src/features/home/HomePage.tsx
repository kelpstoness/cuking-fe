import { Link } from 'react-router-dom';
import { useCats } from '@/features/cats/useCats';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { useArticles } from '@/features/articles/useArticles';
import { useMenus } from '@/features/menu/useMenus';
import { ButtonLink } from '@/components/ui/Button';
import { CardSkeletonGrid, ErrorState } from '@/components/ui/States';
import { Reveal } from '@/components/ui/Reveal';
import { StatusLabel } from '@/components/ui/StatusPill';
import { InstagramIcon, PinIcon, WhatsAppIcon } from '@/components/ui/icons';
import { rupiah, tanggal, waLink } from '@/lib/format';
import type { Cat } from '@/types/domain';

/**
 * Halaman depan disusun seperti halaman majalah kafe, bukan tumpukan kartu:
 * masthead di tengah, pita foto melengkung yang menumpuk panel gelap, lalu
 * baris kucing yang tingginya bertingkat, alur adopsi bernomor, dan papan menu
 * bergaya menuboard asli. Tiap bagian punya komposisi berbeda supaya mata
 * tidak membaca pola yang sama berulang.
 */

const langkahAdopsi = [
  {
    nomor: '01',
    judul: 'Lihat kucing',
    isi: 'Umur, sifat, dan status tiap kucing ada di halaman katalog.',
  },
  {
    nomor: '02',
    judul: 'Cerita soal rumah',
    isi: 'Biar kami tahu kondisi rumah dan waktu luangmu.',
  },
  {
    nomor: '03',
    judul: 'Kirim pengajuan',
    isi: 'Dari profil kucing, setelah obrolan sama pengelola.',
  },
  {
    nomor: '04',
    judul: 'Ditinjau pengelola',
    isi: 'Status pengajuan bisa kamu pantau di halaman akun.',
  },
];

function CatTile({ cat, offset }: { cat: Cat; offset?: string }) {
  const foto = cat.photos.find((item) => item.is_primary)?.photo_url ?? cat.photos[0]?.photo_url;

  return (
    <article className={`group ${offset ?? ''}`}>
      <Link
        to={`/kucing/${cat.id}`}
        className="block overflow-hidden rounded-[120px_120px_12px_12px] bg-tosca-soft"
        aria-label={`Lihat profil ${cat.name}`}
      >
        {foto ? (
          <img
            src={foto}
            alt={`Foto ${cat.name}`}
            loading="lazy"
            className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : null}
      </Link>
      <div className="mt-4 flex items-baseline justify-between gap-3">
        <h3 className="text-[1.65rem] leading-none text-brown">
          <Link
            to={`/kucing/${cat.id}`}
            className="hover:underline decoration-brown/30 underline-offset-4"
          >
            {cat.name}
          </Link>
        </h3>
        <StatusLabel status={cat.status} />
      </div>
      <p className="mt-1.5 text-sm text-brown-muted">
        {cat.gender} · {cat.age_category} {cat.age_months} bulan
      </p>
    </article>
  );
}

export function HomePage() {
  const settings = useSiteSettings();
  const cats = useCats({ status: 'Tersedia', per_page: 6, sort: 'terbaru' });
  const articles = useArticles();
  const menus = useMenus();

  const jumlahTersedia = cats.data?.total ?? 0;
  const kucing = (cats.data?.items ?? []).slice(0, 3);
  const latestArticles = (articles.data ?? []).slice(0, 2);
  const menuList = (menus.data ?? []).filter((menu) => menu.is_available).slice(0, 9);

  return (
    <div>
      {/* 1. Masthead: judul di tengah, lalu pita foto menumpuk panel gelap. */}
      <section className="relative overflow-hidden pb-0">
        <div className="mx-auto max-w-4xl px-4 pt-14 text-center sm:px-6 sm:pt-20">
          <h1 className="mx-auto max-w-3xl text-balance text-[clamp(2.5rem,7vw,5rem)] leading-[0.95] text-brown">
            <span className="block sm:inline">Kucingnya nyari rumah.</span>{' '}
            <span className="inline sm:block">Kamu nyari temen?</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-brown sm:text-lg">
            Cat cafe di Beji, Depok, buka sejak 2023. Datang buat ngopi, atau cerita dulu soal
            rumahmu dan bawa satu pulang.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <ButtonLink to="/kucing">Lihat kucing</ButtonLink>
            <Link
              to="/kuis"
              className="inline-flex min-h-11 items-center text-sm font-semibold text-brown underline decoration-tosca-mid decoration-2 underline-offset-[6px]"
            >
              atau cerita soal rumahmu
            </Link>
          </div>
        </div>

        <div className="relative mt-12 sm:mt-16">
          <div className="absolute inset-x-0 bottom-0 h-[58%] bg-tosca-deep" aria-hidden="true" />
          <div className="relative mx-auto grid max-w-5xl grid-cols-3 items-end gap-3 px-4 sm:gap-6 sm:px-6">
            <div className="arch-frame aspect-[3/4] translate-y-4">
              <img
                src="/media/cafe/interior-2.webp"
                alt="Ruang utama Bilik Kucing dengan kursi kayu dan kucing yang tidur"
                className="size-full object-cover"
              />
            </div>
            <div className="arch-frame aspect-[3/4] -translate-y-6">
              <img
                src={settings.data?.hero_image_url ?? '/media/cafe/hero-people.webp'}
                alt="Pengunjung memangku kucing di Bilik Kucing"
                className="size-full object-cover"
              />
            </div>
            <div className="arch-frame aspect-[3/4] translate-y-4">
              <img
                src="/media/cats/micah.webp"
                alt="Micah, kucing oranye putih yang sedang diadopsi"
                className="size-full object-cover"
              />
            </div>
          </div>

          <div className="relative mx-auto max-w-5xl px-3 pb-10 pt-14 sm:px-6 sm:pb-12">
            <dl className="grid gap-6 text-cream sm:grid-cols-3 sm:gap-4">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-cream/85">
                  Siap diadopsi
                </dt>
                <dd className="mt-1 text-balance text-xl sm:text-2xl">
                  {cats.isPending ? '...' : `${jumlahTersedia} kucing`}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-cream/85">
                  Jam buka
                </dt>
                <dd className="mt-1 text-balance text-xl sm:text-2xl">
                  {settings.data?.opening_hours ?? 'Selasa sampai Minggu'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-cream/85">
                  Lokasi
                </dt>
                <dd className="mt-1 text-balance text-xl sm:text-2xl">Kukusan, Beji, Depok</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* 2. Baris kucing: tinggi bertingkat, bukan grid rata. */}
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-6 sm:px-6 sm:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-brown/15 pb-5">
          <h2 className="text-3xl text-brown sm:text-4xl">Lagi nyari rumah</h2>
          <Link
            to="/kucing"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-brown underline decoration-brown/35 underline-offset-[6px] hover:decoration-brown"
          >
            Lihat semua kucing
          </Link>
        </div>

        <div className="mt-10">
          {cats.isPending ? <CardSkeletonGrid /> : null}
          {cats.isError ? (
            <ErrorState
              description="Daftar kucing gagal diambil. Coba muat ulang, atau cek Instagram @bilik.kucing."
              onRetry={() => void cats.refetch()}
            />
          ) : null}
          {cats.data && cats.data.items.length === 0 ? (
            <p className="max-w-xl text-brown-muted">
              Minggu ini belum ada yang dibuka. Chat WhatsApp buat masuk daftar tunggu.
            </p>
          ) : null}

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {kucing.map((cat, index) => (
              <Reveal key={cat.id} delay={index * 70}>
                <CatTile
                  cat={cat}
                  offset={index === 1 ? 'lg:translate-y-8' : index === 2 ? 'lg:translate-y-16' : ''}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Alur adopsi: angka besar di atas garis, tanpa kotak. */}
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-16 sm:px-6 sm:pt-24">
        <Reveal>
          <h2 className="max-w-2xl text-3xl text-brown sm:text-4xl">
            Empat langkah, dari lihat-lihat sampai bawa pulang.
          </h2>
        </Reveal>
        <ol className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {langkahAdopsi.map((langkah, index) => (
            <li key={langkah.nomor}>
              <Reveal delay={index * 60}>
                <div className="border-t-2 border-brown/20 pt-4">
                  <p className="text-4xl text-tosca-deep sm:text-5xl">{langkah.nomor}</p>
                  <h3 className="mt-3 text-xl text-brown">{langkah.judul}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-brown-muted">{langkah.isi}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* 4. Saringan: pintu masuk yang tenang, bukan ajakan. */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid gap-8 md:grid-cols-[0.95fr_1.05fr] md:gap-16">
          <h2 className="text-[clamp(1.75rem,3.4vw,2.5rem)] leading-[1.08] text-brown">
            Sebelum ketemu kucingnya, kami tanya dulu soal rumahmu.
          </h2>
          <div>
            <p className="max-w-xl leading-relaxed text-brown-muted">
              Bukan tes dan bukan nilai. Jawabanmu dipakai pengelola buat lihat kucing mana yang pas
              sama kondisi rumah dan waktu luangmu. Yang ngajak obrol tetap orang, bukan hitungan.
            </p>
            <Link
              to="/kuis"
              className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-brown underline decoration-tosca-mid decoration-2 underline-offset-[6px]"
            >
              Cerita soal rumahmu
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Papan menu: titik-titik harga seperti menuboard di kafe. */}
      <section className="bg-cream">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl text-brown sm:text-4xl">Papan menu</h2>
              <p className="mt-2 text-brown-muted">Harga sama kayak di kafe. Semua topping 4rb.</p>
            </div>
            <ButtonLink to="/menu" variant="link" size="sm">
              Menu lengkap
            </ButtonLink>
          </div>

          <ul className="mt-8 grid gap-x-14 sm:grid-cols-2 lg:grid-cols-3">
            {menuList.map((menu) => (
              <li key={menu.id} className="flex items-baseline justify-between gap-4 py-2">
                <span className="text-brown">{menu.name}</span>
                <span className="font-semibold tabular-nums text-brown-muted">
                  {rupiah(menu.price)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. Artikel: tanggal besar di kiri, judul di kanan. */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-3xl text-brown sm:text-4xl">Sebelum bawa pulang</h2>
          <Link
            to="/artikel"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-brown underline decoration-tosca-mid decoration-2 underline-offset-[6px]"
          >
            Semua artikel
          </Link>
        </div>

        <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-12">
          {latestArticles.map((article, index) => (
            <Reveal key={article.id} delay={index * 70}>
              <article className="border-t border-brown/20 pt-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brown-muted">
                  {tanggal(article.published_at)}
                </p>
                <h3 className="mt-3 text-2xl leading-tight text-brown">
                  <Link
                    to={`/artikel/${article.slug}`}
                    className="hover:underline decoration-tosca-mid decoration-2 underline-offset-4"
                  >
                    {article.title}
                  </Link>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-brown-muted">{article.excerpt}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 7. Mampir: panel coklat gelap sebagai penutup, bukan kartu. */}
      <section className="bg-brown">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-20 md:grid-cols-[1.05fr_0.95fr] md:items-end">
          <div>
            <h2 className="text-[clamp(2rem,4.5vw,3.25rem)] leading-[1.02] text-cream">
              Mampir dulu
            </h2>
            <p className="mt-4 max-w-lg text-cream/85">
              Reservasi lewat WhatsApp. Kalau mau ketemu kucing tertentu, sebut namanya biar kami
              siapkan mejanya.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              {settings.data ? (
                <a
                  href={waLink(
                    settings.data.whatsapp_number,
                    'Halo Bilik Kucing, saya mau reservasi meja.',
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] bg-cream px-5 text-sm font-semibold text-brown hover:bg-white"
                >
                  <WhatsAppIcon size={18} /> Reservasi
                </a>
              ) : null}
              <a
                href="https://instagram.com/bilik.kucing"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-cream underline decoration-cream/40 underline-offset-[6px] hover:decoration-cream"
              >
                <InstagramIcon size={18} /> @bilik.kucing
              </a>
            </div>
          </div>

          <dl className="space-y-5 border-t border-cream/25 pt-6 text-cream md:border-t-0 md:border-l md:border-cream/25 md:pl-8 md:pt-0">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-cream/85">
                Alamat
              </dt>
              <dd className="mt-1.5 flex items-start gap-2">
                <PinIcon size={18} className="mt-0.5 shrink-0" />
                <span>{settings.data?.address ?? 'Kukusan, Beji, Depok'}</span>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-cream/85">
                Jam buka
              </dt>
              <dd className="mt-1.5">
                {settings.data?.opening_hours ?? 'Selasa sampai Minggu, Senin tutup'}
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </div>
  );
}
