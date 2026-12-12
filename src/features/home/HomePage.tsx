import { Link } from 'react-router-dom';
import { useCats } from '@/features/cats/useCats';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { useMenus } from '@/features/menu/useMenus';
import { ErrorState } from '@/components/ui/States';
import { CatStatusChip, StatusLabel } from '@/components/ui/StatusPill';
import { CatCard } from '@/features/cats/CatCard';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { ChapterHead } from '@/components/ui/Editorial';
import { InstagramIcon, WhatsAppIcon } from '@/components/ui/icons';
import { usePageMeta } from '@/lib/usePageMeta';
import { openingStatus } from '@/lib/openingHours';
import { rupiah, waLink } from '@/lib/format';
import { catPhotoThumb } from '@/lib/catPhoto';

/**
 * Beranda dibaca seperti sampul majalah kafe: judul besar, satu foto yang
 * menyambut, lalu bab-bab pendek. Komposisi tiap bab sengaja berbeda supaya
 * halaman tidak terasa sebagai deretan kartu.
 */

const HERO_SRC = '/media/cafe/hero-people.webp';
const HERO_SET = '/media/cafe/hero-people-480.webp 480w, /media/cafe/hero-people-960.webp 960w';
const HERO_SIZES = '(min-width: 768px) 460px, 100vw';

const langkah = [
  {
    nomor: '01',
    judul: 'Baca profilnya',
    isi: 'Umur, kesehatan, dan sifatnya ada di halaman kucing. Kalau belum yakin, isi kuis dulu.',
  },
  {
    nomor: '02',
    judul: 'Ceritakan rumahmu',
    isi: 'Kuis singkat soal tempat tinggal, waktu luang, dan pengalaman dengan kucing.',
  },
  {
    nomor: '03',
    judul: 'Ajukan adopsi',
    isi: 'Isi formulir dari halaman kucing. Pengelola akan menghubungi lewat WhatsApp.',
  },
];

export function HomePage() {
  usePageMeta(
    'Bilik Kucing, cat cafe dan program adopsi di Depok',
    'Cat cafe dan program adopsi kucing di Kukusan, Beji, Depok. Lihat kucing yang siap diadopsi, isi kuis dua menit, lalu ajukan adopsi.',
    { path: '/' },
  );

  const settings = useSiteSettings();
  const cats = useCats({ status: 'Tersedia', per_page: 6, sort: 'terbaru' });
  const menus = useMenus();

  const kucing = (cats.data?.items ?? []).slice(0, 6);
  const jumlahTersedia = cats.data?.total ?? 0;
  const unggulan = kucing[0];
  const kartu = kucing.slice(0, 3);
  const daftar = kucing.slice(3, 6);
  const menuList = (menus.data ?? []).filter((menu) => menu.is_available).slice(0, 5);
  const status = openingStatus(settings.data?.opening_hours);
  const heroSrc = settings.data?.hero_image_url ?? HERO_SRC;
  const heroSet = heroSrc === HERO_SRC ? HERO_SET : undefined;
  const jumlahLabel = cats.isPending
    ? 'Memuat daftar kucing'
    : kucing.length < jumlahTersedia
      ? `${kucing.length} dari ${jumlahTersedia} kucing`
      : `${jumlahTersedia} kucing siap diadopsi`;
  const alamat = settings.data?.address ?? 'Jl. K.H.M. Usman No.80A, Kukusan, Beji, Depok';

  return (
    <div>
      <section className="bg-cream">
        <div className="wrap pb-5 pt-4 sm:pb-6 sm:pt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-ink/20 pb-3">
            <p className="text-xs font-semibold text-ink">Cat cafe dan program adopsi kucing</p>
            <p className="text-xs text-ink-muted">Kukusan, Beji, Depok</p>
          </div>

          <div className="mt-8 grid gap-10 md:grid-cols-12 md:items-center md:gap-10 lg:mt-12">
            <div className="md:col-span-7">
              <h1 className="display-hero enter text-ink">
                Kucing yang mencari rumah, dan meja untuk bertemu mereka.
              </h1>
              <p
                className="enter mt-6 max-w-md text-lg text-ink"
                style={{ animationDelay: '90ms' }}
              >
                Bilik Kucing adalah cat cafe di Kukusan, Beji. Sebagian kucing di sini adalah rescue
                yang siap diadopsi. Datang untuk ngopi, atau langsung kenalan dengan mereka.
              </p>
              <div
                className="enter mt-8 flex flex-wrap items-center gap-3"
                style={{ animationDelay: '170ms' }}
              >
                <ButtonLink to="/kucing">Lihat kucing</ButtonLink>
                {settings.data ? (
                  <a
                    href={waLink(
                      settings.data.whatsapp_number,
                      'Halo Bilik Kucing, saya mau reservasi meja.',
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] border border-ink/30 px-5 text-sm font-semibold text-ink transition-colors duration-200 hover:border-ink hover:bg-paper"
                  >
                    <WhatsAppIcon size={18} />
                    Reservasi meja
                  </a>
                ) : null}
              </div>
            </div>

            <figure className="md:col-span-5 md:col-start-8">
              <div className="photo-in relative">
                <img
                  src={heroSrc}
                  srcSet={heroSet}
                  sizes={HERO_SIZES}
                  width={1200}
                  height={1500}
                  alt="Pengunjung memangku kucing di ruang utama Bilik Kucing"
                  fetchPriority="high"
                  decoding="async"
                  className="aspect-4/5 max-h-[34rem] w-full rounded-[var(--radius-card)] object-cover object-[50%_22%] md:h-[32rem] md:max-h-none"
                />

                {unggulan ? (
                  <Link
                    to={`/kucing/${unggulan.id}`}
                    className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-[var(--radius-card)] bg-page/95 p-3 transition-colors hover:bg-paper sm:inset-x-4 sm:bottom-4"
                  >
                    {unggulan.photos[0] ? (
                      <img
                        src={catPhotoThumb(unggulan.photos[0].photo_url)}
                        alt=""
                        width={56}
                        height={56}
                        className="size-12 shrink-0 rounded-[2px] object-cover md:hidden lg:block"
                      />
                    ) : null}
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs leading-snug text-ink-muted">
                        Sedang mencari rumah
                      </span>
                      <span className="block font-display text-xl leading-tight text-ink">
                        {unggulan.name}, {unggulan.age_months} bulan
                      </span>
                    </span>
                    <span className="md:hidden lg:inline-flex">
                      <CatStatusChip status={unggulan.status} />
                    </span>
                  </Link>
                ) : null}
              </div>
              <figcaption className="mt-2.5 flex items-baseline justify-between gap-4 border-t border-ink/15 pt-2 text-xs text-ink-muted">
                <span>Ruang utama Bilik Kucing</span>
                <span>Kukusan, Depok</span>
              </figcaption>
            </figure>
          </div>

          <dl className="mt-10 grid border-y border-ink/20 sm:grid-cols-3 sm:divide-x sm:divide-ink/15">
            <div className="py-4 sm:py-5 sm:pr-6">
              <dt className="text-xs text-ink-muted">Hari ini</dt>
              <dd className="mt-1.5 font-display text-2xl leading-tight text-ink">
                {status ? status.label : 'Selasa sampai Minggu'}
              </dd>
              <dd className="text-sm text-ink-muted">
                {status ? status.hours : '12.00 sampai 21.00'}
              </dd>
            </div>
            <div className="border-t border-ink/15 py-4 sm:border-t-0 sm:px-6 sm:py-5">
              <dt className="text-xs text-ink-muted">Alamat</dt>
              <dd className="mt-1.5 max-w-xs text-sm font-semibold leading-relaxed text-ink">
                {alamat}
              </dd>
            </div>
            <div className="border-t border-ink/15 py-4 sm:border-t-0 sm:py-5 sm:pl-6">
              <dt className="text-xs text-ink-muted">Adopsi</dt>
              <dd
                className="mt-1.5 font-display text-2xl leading-tight text-ink"
                aria-live="polite"
              >
                {cats.isPending ? 'Memuat' : `${jumlahTersedia} kucing`}
              </dd>
              <dd className="text-sm text-ink-muted">
                {cats.isPending ? jumlahLabel : 'siap diadopsi'}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="wrap py-16 sm:py-24">
        <Reveal>
          <ChapterHead
            number="01"
            label="Kucing"
            title="Siap diadopsi"
            description="Buka satu profil untuk membaca ceritanya. Kalau cocok, ajukan adopsi dari halaman itu."
            action={
              <ButtonLink to="/kucing" variant="secondary" size="sm">
                Semua kucing
              </ButtonLink>
            }
          />
        </Reveal>

        {cats.isPending ? (
          <div className="mt-10 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i}>
                <div className="aspect-4/5 rounded-[var(--radius-card)] bg-ink/8" />
                <div className="mt-3 h-6 w-32 rounded bg-ink/8" />
                <div className="mt-2 h-4 w-44 rounded bg-ink/8" />
              </div>
            ))}
          </div>
        ) : null}

        {cats.isError ? (
          <ErrorState
            description="Daftar kucing gagal diambil. Coba muat ulang, atau cek Instagram @bilik.kucing."
            onRetry={() => void cats.refetch()}
          />
        ) : null}

        {cats.data && kucing.length === 0 ? (
          <p className="mt-10 max-w-xl text-ink-muted">
            Minggu ini belum ada yang dibuka. Chat WhatsApp untuk masuk daftar tunggu.
          </p>
        ) : null}

        {kartu.length > 0 ? (
          <div className="mt-10 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {kartu.map((cat, index) => (
              <Reveal key={cat.id} delay={index * 70}>
                <CatCard cat={cat} size="lg" />
              </Reveal>
            ))}
          </div>
        ) : null}

        {daftar.length > 0 ? (
          <div className="mt-12 border-t border-ink/20">
            {daftar.map((cat, index) => {
              const photo =
                cat.photos.find((item) => item.is_primary)?.photo_url ?? cat.photos[0]?.photo_url;
              return (
                <Reveal key={cat.id} delay={index * 60}>
                  <Link
                    to={`/kucing/${cat.id}`}
                    className="group flex items-center gap-4 border-b border-ink/15 py-4 transition-colors hover:bg-paper sm:gap-6 sm:py-5"
                  >
                    {photo ? (
                      <img
                        src={catPhotoThumb(photo)}
                        alt=""
                        width={80}
                        height={80}
                        loading="lazy"
                        className="size-16 shrink-0 rounded-[2px] object-cover sm:size-20"
                      />
                    ) : (
                      <span className="grid size-16 shrink-0 place-items-center rounded-[2px] bg-shell text-xs text-ink-muted sm:size-20">
                        Tanpa foto
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-2xl leading-none text-ink">
                        {cat.name}
                      </span>
                      <span className="mt-1.5 block text-xs text-ink-muted">
                        {cat.gender} · {cat.age_category} {cat.age_months} bulan
                        {cat.personality_tags.length > 0
                          ? ` · ${cat.personality_tags.slice(0, 2).join(', ')}`
                          : ''}
                      </span>
                    </span>
                    <StatusLabel status={cat.status} />
                  </Link>
                </Reveal>
              );
            })}
          </div>
        ) : null}
      </section>

      <section className="bg-tosca-soft">
        <div className="wrap grid gap-10 py-16 md:grid-cols-12 md:gap-12 sm:py-24">
          <div className="md:col-span-5">
            <ChapterHead
              number="02"
              label="Alur adopsi"
              title="Cara mengajukan adopsi"
              description="Setiap pengajuan dibaca pengelola dan dibahas lewat WhatsApp. Tidak ada persetujuan otomatis, jadi ceritakan kondisimu dengan jujur."
            />
            <ButtonLink to="/kuis" className="mt-7">
              Isi cerita rumah
            </ButtonLink>
          </div>

          <ol className="border-t border-ink/25 md:col-span-7">
            {langkah.map((item) => (
              <li
                key={item.nomor}
                className="grid grid-cols-[2.5rem_1fr] gap-4 border-b border-ink/25 py-6 sm:grid-cols-[4.5rem_1fr] sm:gap-6"
              >
                <span className="font-display text-3xl leading-none text-tosca-deep sm:text-4xl">
                  {item.nomor}
                </span>
                <div>
                  <h3 className="text-lg font-bold text-ink">{item.judul}</h3>
                  <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-ink/80">{item.isi}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-tosca-deep text-cream">
        <div className="wrap grid gap-10 py-16 md:grid-cols-12 md:items-center md:gap-12 sm:py-24">
          <div className="md:col-span-5">
            <p className="chapter text-cream/75">
              <span className="chapter-num text-sand">03</span>
              Menu
            </p>
            <h2 className="display-xl mt-4 text-cream">Ngopi dulu, kenalan sama kucingnya.</h2>
            <p className="mt-4 max-w-md text-cream/85">
              Kopi, teh, dan makanan rumahan. Semua kucing di kafe bebas didekati, tapi biarkan
              mereka yang datang duluan.
            </p>

            {menus.isPending ? <p className="mt-7 text-sm text-cream/80">Memuat menu</p> : null}
            {menus.isError ? (
              <p className="mt-7 text-sm text-cream/85">
                Menu gagal dimuat. Chat WhatsApp untuk tanya yang tersedia hari ini.
              </p>
            ) : null}

            {menuList.length > 0 ? (
              <ul className="mt-8 border-t border-cream/25">
                {menuList.map((menu) => (
                  <li key={menu.id} className="flex items-baseline border-b border-cream/15 py-3.5">
                    <span className="text-cream">{menu.name}</span>
                    <span className="leader" aria-hidden="true" />
                    <span className="price font-display text-xl text-sand">
                      {rupiah(menu.price)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <ButtonLink to="/menu" variant="secondary" size="sm">
                Lihat menu dan promo
              </ButtonLink>
              {settings.data ? (
                <a
                  href={waLink(
                    settings.data.whatsapp_number,
                    'Halo Bilik Kucing, saya mau reservasi meja.',
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-cream underline decoration-cream/40 underline-offset-4 hover:decoration-cream"
                >
                  <WhatsAppIcon size={18} /> Reservasi
                </a>
              ) : null}
            </div>
          </div>

          <Reveal variant="mask" className="md:col-span-7">
            <img
              src="/media/cafe/interior-2-960.webp"
              srcSet="/media/cafe/interior-2-640.webp 640w, /media/cafe/interior-2-960.webp 960w"
              sizes="(min-width: 768px) 640px, 100vw"
              width={1600}
              height={1200}
              alt="Meja panjang dan kursi di ruang utama Bilik Kucing"
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full rounded-[var(--radius-card)] object-cover"
            />
            <p className="mt-2.5 flex items-baseline justify-between gap-4 border-t border-cream/20 pt-2 text-xs text-cream/75">
              <span>Ruang utama, dekat jendela</span>
              <span>Bilik Kucing</span>
            </p>
          </Reveal>
        </div>
      </section>

      <section className="wrap py-16 sm:py-24">
        <ChapterHead
          number="04"
          label="Mampir"
          title="Mampir ke Kukusan"
          description="Reservasi lewat WhatsApp. Sebut tanggal, jam, jumlah orang, dan kucing yang mau kamu temui."
        />

        <div className="mt-10 grid gap-10 md:grid-cols-12 md:items-start md:gap-12">
          <div className="md:col-span-5">
            <p className="font-display text-2xl leading-snug text-ink sm:text-3xl">{alamat}</p>

            <dl className="mt-8 border-y border-ink/15 text-sm">
              <div className="flex gap-6 border-b border-ink/12 py-3.5">
                <dt className="w-24 shrink-0 text-ink-muted">Jam buka</dt>
                <dd className="text-ink">
                  {settings.data?.opening_hours ?? 'Selasa sampai Minggu, 12.00 sampai 21.00'}
                </dd>
              </div>
              <div className="flex gap-6 border-b border-ink/12 py-3.5">
                <dt className="w-24 shrink-0 text-ink-muted">Hari ini</dt>
                <dd className="text-ink">
                  {status ? `${status.label}, ${status.hours}` : 'Cek jam buka di WhatsApp'}
                </dd>
              </div>
              <div className="flex gap-6 py-3.5">
                <dt className="w-24 shrink-0 text-ink-muted">Catatan</dt>
                <dd className="text-ink">Senin tutup. Reservasi sebelum datang.</dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              {settings.data ? (
                <a
                  href={waLink(
                    settings.data.whatsapp_number,
                    'Halo Bilik Kucing, saya mau reservasi meja.',
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] bg-ink px-5 text-sm font-semibold text-cream transition-colors duration-200 hover:bg-tosca-deep"
                >
                  <WhatsAppIcon size={18} /> Reservasi via WhatsApp
                </a>
              ) : null}
              <a
                href={
                  settings.data?.instagram_handle
                    ? `https://instagram.com/${settings.data.instagram_handle.replace('@', '')}`
                    : 'https://instagram.com/bilik.kucing'
                }
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
              >
                <InstagramIcon size={18} /> {settings.data?.instagram_handle ?? '@bilik.kucing'}
              </a>
            </div>
          </div>

          <Reveal variant="mask" className="md:col-span-7" delay={100}>
            <div className="grid grid-cols-12 items-start gap-3">
              <img
                src="/media/cafe/hero-interior.webp"
                width={1600}
                height={1200}
                alt="Ruang utama Bilik Kucing dengan meja dan tanaman"
                loading="lazy"
                decoding="async"
                className="col-span-8 aspect-4/5 w-full rounded-[var(--radius-card)] object-cover"
              />
              <img
                src="/media/menu/drink-2.webp"
                width={1000}
                height={1250}
                alt="Kopi di cup Bilik Kucing"
                loading="lazy"
                decoding="async"
                className="col-span-4 mt-10 aspect-3/4 w-full rounded-[var(--radius-card)] object-cover"
              />
            </div>
            <p className="mt-3 flex items-baseline justify-between gap-4 border-t border-ink/15 pt-2 text-xs text-ink-muted">
              <span>Meja panjang dan kopi rumahan</span>
              <span>Bilik Kucing</span>
            </p>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
