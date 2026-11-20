import { Link } from 'react-router-dom';
import { useCats } from '@/features/cats/useCats';
import { CatCard } from '@/features/cats/CatCard';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { useArticles } from '@/features/articles/useArticles';
import { useMenus } from '@/features/menu/useMenus';
import { ButtonLink } from '@/components/ui/Button';
import { CardSkeletonGrid, ErrorState, SectionHeading } from '@/components/ui/States';
import { ArrowRightIcon, ClockIcon, InstagramIcon, PinIcon, WhatsAppIcon } from '@/components/ui/icons';
import { rupiah, tanggal, waLink } from '@/lib/format';

const menuHighlights = ['Gula Aren', 'Latte', "Mac n' Cheese", 'Churros', 'Lemon Mojito'];

export function HomePage() {
  const settings = useSiteSettings();
  const cats = useCats({ status: 'Tersedia', per_page: 3, sort: 'terbaru' });
  const articles = useArticles();
  const menus = useMenus();

  const availableCount = cats.data?.total ?? 0;
  const highlights = (menus.data ?? []).filter((menu) => menuHighlights.includes(menu.name));
  const latestArticles = (articles.data ?? []).slice(0, 2);

  return (
    <div>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-10 pt-10 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:pt-14">
        <div>
          <h1 className="text-[2.9rem] leading-[1.04] text-brown sm:text-6xl lg:text-[4rem]">
            Cari kucing yang cocok, bukan yang paling lucu.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-brown sm:text-lg">
            Bilik Kucing itu cat cafe dan eatery di Kukusan, Beji, Depok. Sebagian kucing di sini adalah
            kucing rescue yang sedang mencari rumah. Isi kuis singkat, kami tunjukkan tiga kucing yang
            karakternya paling dekat dengan keseharianmu.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink to="/kucing">Lihat kucing yang bisa diadopsi</ButtonLink>
            <ButtonLink to="/kuis" variant="secondary">
              Isi kuis kecocokan
            </ButtonLink>
          </div>

          <dl className="mt-9 grid max-w-lg grid-cols-2 gap-x-6 gap-y-4 border-t border-brown/15 pt-5 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-brown-muted">Sedang mencari rumah</dt>
              <dd className="text-lg font-bold text-brown">
                {cats.isPending ? '...' : `${availableCount} kucing`}
              </dd>
            </div>
            <div>
              <dt className="text-brown-muted">Jam buka</dt>
              <dd className="font-semibold text-brown">{settings.data?.opening_hours ?? 'Selasa sampai Minggu'}</dd>
            </div>
            <div>
              <dt className="text-brown-muted">Lokasi</dt>
              <dd className="font-semibold text-brown">Kukusan, Beji, Depok</dd>
            </div>
          </dl>
        </div>

        <div className="relative">
          <div className="arch-frame aspect-[5/6] w-full bg-tosca-soft">
            <img
              src={settings.data?.hero_image_url ?? '/media/cafe/hero-people.webp'}
              alt="Pengunjung memangku kucing di ruang utama Bilik Kucing"
              className="size-full object-cover"
            />
          </div>
          <div className="absolute -bottom-5 -left-3 hidden w-40 rotate-[-3deg] rounded-[14px] border-4 border-paper bg-paper p-1.5 shadow-[0_10px_24px_-16px_rgba(81,46,45,0.45)] sm:block sm:-left-8 sm:w-44">
            <img
              src="/media/cats/tuna.webp"
              alt="Tuna, kucing pertama yang direscue Bilik Kucing"
              className="aspect-square w-full rounded-[10px] object-cover"
            />
            <p className="px-1 pb-1 pt-1.5 text-xs font-semibold text-brown">Tuna, kucing pertama di sini</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-4 pb-12 sm:px-6">
        <SectionHeading
          title="Sedang mencari rumah"
          description="Diurutkan dari yang paling baru masuk. Klik satu kucing untuk baca cerita rescue dan catatan kesehatannya."
          action={
            <Link
              to="/kucing"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-brown/25 px-4 text-sm font-bold text-brown hover:bg-paper"
            >
              Semua kucing <ArrowRightIcon size={16} />
            </Link>
          }
        />
        <div className="mt-8">
          {cats.isPending ? <CardSkeletonGrid /> : null}
          {cats.isError ? (
            <ErrorState
              description="Daftar kucing tidak bisa diambil dari server. Coba muat ulang, atau lihat Instagram @bilik.kucing."
              onRetry={() => void cats.refetch()}
            />
          ) : null}
          {cats.data && cats.data.items.length === 0 ? (
            <p className="card-flat px-6 py-10 text-center text-brown-muted">
              Belum ada kucing yang dibuka untuk adopsi minggu ini. Hubungi pengelola lewat WhatsApp untuk
              masuk daftar tunggu.
            </p>
          ) : null}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {cats.data?.items.map((cat) => <CatCard key={cat.id} cat={cat} />)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid gap-8 rounded-[26px] bg-brown px-6 py-10 text-cream sm:px-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <h2 className="text-4xl text-cream sm:text-5xl">Enam pertanyaan, dua menit.</h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-cream/85 sm:text-base">
              Kami tanya soal kondisi rumah, waktu luang, alergi di rumah, dan sifat kucing yang kamu cari.
              Hasilnya tiga kucing dengan alasan kenapa cocok, bukan daftar acak.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink to="/kuis" variant="secondary">
                Mulai kuis
              </ButtonLink>
              <Link
                to="/tentang"
                className="inline-flex min-h-11 items-center px-1 text-sm font-semibold text-cream underline decoration-cream/40 underline-offset-4 hover:decoration-cream"
              >
                Cara pengajuan adopsi
              </Link>
            </div>
          </div>
          <ol className="flex flex-col gap-2 text-sm text-cream/85">
            {[
              'Kondisi rumah dan izin penghuni',
              'Alergi di rumah',
              'Waktu luang tiap hari',
              'Pengalaman merawat kucing',
              'Sifat kucing yang dicari',
              'Hasil dan alasan kecocokan',
            ].map((item, index) => (
              <li key={item} className="flex items-center gap-3 border-b border-cream/15 pb-2">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-cream/15 text-xs font-bold text-cream tabular-nums">
                  {index + 1}
                </span>
                {item}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div className="order-2 lg:order-1">
            <h2 className="text-4xl text-brown sm:text-5xl">Dari papan menu</h2>
            <p className="mt-3 text-brown-muted">
              Harga dan nama menu diambil dari papan menu kafe. Semua topping tambahan 4.000.
            </p>
            <ul className="mt-6 divide-y divide-brown/12 border-y border-brown/12">
              {highlights.map((menu) => (
                <li key={menu.id} className="flex items-center justify-between gap-4 py-3">
                  <div>
                    <p className="font-semibold text-brown">{menu.name}</p>
                    <p className="text-xs text-brown-muted">{menu.category}</p>
                  </div>
                  <span className="price-tag">{rupiah(menu.price)}</span>
                </li>
              ))}
            </ul>
            <ButtonLink to="/menu" variant="outline" className="mt-6">
              Lihat menu dan promo
            </ButtonLink>
          </div>
          <div className="order-1 grid grid-cols-2 gap-4 lg:order-2">
            <div className="arch-frame aspect-3/4 bg-tosca-soft">
              <img src="/media/menu/drink-1.webp" alt="Es kopi susu di cup Bilik Kucing" className="size-full object-cover" />
            </div>
            <div className="arch-frame mt-8 aspect-3/4 bg-tosca-soft">
              <img src="/media/menu/drink-3.webp" alt="Minuman dingin di meja kafe" className="size-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <SectionHeading
          title="Bacaan sebelum adopsi"
          description="Ditulis pengelola kafe dari pertanyaan yang paling sering masuk."
          action={
            <Link to="/artikel" className="text-sm font-bold text-brown underline decoration-tosca-mid decoration-2 underline-offset-4">
              Semua artikel
            </Link>
          }
        />
        <div className="mt-6 divide-y divide-brown/12 border-y border-brown/12">
          {latestArticles.map((article) => (
            <article key={article.id} className="grid gap-2 py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
              <p className="text-xs font-semibold text-brown-muted">{tanggal(article.published_at)}</p>
              <div>
                <h3 className="text-xl text-brown">
                  <Link to={`/artikel/${article.slug}`} className="hover:underline decoration-tosca-mid underline-offset-4">
                    {article.title}
                  </Link>
                </h3>
                <p className="mt-1 text-sm text-brown-muted">{article.excerpt}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="card-flat grid gap-8 p-6 sm:p-9 md:grid-cols-2 md:items-center">
          <div>
            <h2 className="text-3xl text-brown sm:text-4xl">Mampir dulu, baru putuskan</h2>
            <p className="mt-3 text-sm leading-relaxed text-brown-muted">
              Reservasi meja lewat WhatsApp. Kalau mau ketemu kucing yang kamu incar, sebut namanya saat
              reservasi supaya pengelola bisa siapkan waktunya.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              {settings.data ? (
                <a
                  href={waLink(settings.data.whatsapp_number, 'Halo Bilik Kucing, saya mau reservasi meja.')}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] bg-brown px-4 text-sm font-semibold text-cream"
                >
                  <WhatsAppIcon size={18} /> Reservasi lewat WhatsApp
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
          </div>
          <dl className="space-y-3 text-sm">
            <div className="flex gap-3">
              <PinIcon size={20} />
              <div>
                <dt className="font-semibold text-brown">Alamat</dt>
                <dd className="text-brown-muted">{settings.data?.address}</dd>
              </div>
            </div>
            <div className="flex gap-3">
              <ClockIcon size={20} />
              <div>
                <dt className="font-semibold text-brown">Jam buka</dt>
                <dd className="text-brown-muted">{settings.data?.opening_hours}</dd>
              </div>
            </div>
          </dl>
        </div>
      </section>
    </div>
  );
}
