import type { ReactNode } from 'react';
import { ArrowRightIcon, InstagramLogoIcon, StarIcon } from '@phosphor-icons/react';
import { RevealSection } from '@/components/ui/Reveal';
import { Link, useNavigate } from 'react-router-dom';
import { useCats } from '@/features/cats/useCats';
import { useIsAdmin } from '@/features/auth/useIsAdmin';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { useMenus } from '@/features/menu/useMenus';
import { isMockMode } from '@/lib/api';
import { localCatPhoto } from '@/features/home/heroCats';
import { CatGallery } from '@/features/home/CatGallery';
import { RotatingWord } from '@/features/home/RotatingWord';
import { QuestionCard } from '@/features/quiz/QuestionCard';
import { quizSteps } from '@/features/quiz/steps';
import { useScreening } from '@/features/quiz/useScreening';
import {
  CafeStory,
  Faq,
  LatestArticles,
  MeetTheCats,
  PartnerShelters,
} from '@/features/home/HomeSections';
import { useJsonLd } from '@/lib/useJsonLd';
import { cafeSchema } from '@/lib/structuredData';
import { ButtonAnchor, ButtonLink } from '@/components/ui/Button';
import { usePageMeta } from '@/lib/usePageMeta';
import pageMeta from '@/seo/pages.json';
import { catPhotoThumb, fadeIn, onPhotoError, primaryPhoto, sizedPhoto } from '@/lib/catPhoto';
import { parseCatAreaHtm } from '@/lib/catAreaHtm';
import { mapsLink, rupiah, waLink } from '@/lib/format';
import { cn } from '@/lib/cn';
import { catPath } from '@/lib/catPath';

function Paw({ className }: { className: string }) {
  return (
    <img
      src="/illustrations/paw-halftone.svg"
      alt=""
      className={cn('pointer-events-none absolute -z-10', className)}
    />
  );
}

function FeatureCard({
  title,
  text,
  className,
  children,
}: {
  title: string;
  text: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn('relative rounded-card bg-primary p-5 shadow-raised sm:p-7', className)}>
      <h3 className="text-2xl leading-tight text-ink sm:text-[1.75rem]">{title}</h3>
      <p className="mt-2.5 max-w-xl leading-relaxed text-body">{text}</p>
      {children}
    </div>
  );
}

const cardLink =
  'mt-4 inline-flex min-h-11 items-center font-semibold text-ink underline underline-offset-4 hover:decoration-2';

export function HomePage() {
  usePageMeta(pageMeta['/'].title, pageMeta['/'].description, { path: '/' });

  const navigate = useNavigate();
  const isAdmin = useIsAdmin();
  const settingsQuery = useSiteSettings();
  const settings = settingsQuery.data;
  useJsonLd('kafe', settings ? cafeSchema(settings) : null);
  const screening = useScreening().data;
  const topPick = screening?.result.recommendations.find((item) => item.cat.status === 'Tersedia');
  const cats = useCats({ per_page: 50 });
  const menus = useMenus();

  const items = cats.data?.items ?? [];
  const cafeCats = useCats({ is_in_cafe: 'Ya', status: 'semua', per_page: 12 });

  // Penghuni kafe ditentukan kolom is_in_cafe, bukan status adopsi: kucing yang
  // masih bisa diadopsi pun bisa tinggal di kafe. Yang menetap ditampilkan dulu.
  const residents = (cafeCats.data?.items ?? [])
    .filter((cat) => (cat.is_in_cafe ? cat.is_in_cafe === 'Ya' : cat.status === 'Hanya di Kafe'))
    .sort((a, b) => Number(b.status === 'Hanya di Kafe') - Number(a.status === 'Hanya di Kafe'))
    .slice(0, 3);
  const availableMenus = (menus.data ?? []).filter((row) => row.is_available);
  const featuredMenu =
    availableMenus.find((row) => row.is_best_seller && row.image_url) ??
    availableMenus.find((row) => row.is_best_seller) ??
    availableMenus.find((row) => row.image_url) ??
    availableMenus[0] ??
    null;
  const featuredVariants = featuredMenu?.variants ?? [];
  const featuredHasPriceSpread =
    featuredVariants.length > 1 && new Set(featuredVariants.map((v) => v.price)).size > 1;
  const featuredPhoto = featuredMenu?.image_url
    ? sizedPhoto(featuredMenu.image_url, 960)
    : isMockMode
      ? '/media/menu/drink-2.webp'
      : null;
  const featuredDescription =
    featuredMenu?.description ??
    (isMockMode
      ? 'Kopi, teh, makanan, sampai waffle. Harganya sama dengan papan menu di kafe.'
      : null);
  const showVisitPhoto = isMockMode || Boolean(settings?.hero_image_url);
  const htm = parseCatAreaHtm(settings);

  return (
    <>
      <section className="wrap relative isolate pt-10 sm:pt-16 lg:pt-20">
        <Paw className="top-4 right-4 w-24 rotate-[18deg] opacity-25 sm:right-8 sm:w-36 lg:top-8 lg:right-16 lg:w-52" />
        <Paw className="top-[21.5rem] right-72 hidden w-32 -rotate-12 opacity-20 lg:block" />

        <h1 className="text-[clamp(2.6rem,7.3vw,6.5rem)] leading-[1.12] tracking-[-0.035em] text-ink">
          <span className="sr-only">Ngopi dulu, siapa tahu pulang bawa teman.</span>
          <span aria-hidden>
            Ngopi dulu, <br className="sm:hidden" />
            siapa tahu
            <br />
            pulang bawa <br className="sm:hidden" />
            <RotatingWord />
          </span>
        </h1>
        {!isMockMode ? (
          settingsQuery.isPending ? (
            <div aria-hidden className="shimmer mt-6 h-7 max-w-xl rounded-control" />
          ) : settings?.tagline ? (
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-body lg:text-xl">
              {settings.tagline}
            </p>
          ) : null
        ) : (
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-body lg:text-xl">
            {settings?.tagline ||
              'Kafe kucing di Kukusan, Depok. Datang untuk kopi, duduk bareng kucingnya, dan sebagian dari mereka bisa kamu adopsi.'}
          </p>
        )}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <ButtonLink to="/adopsi" size="lg">
            Adopsi anobul yang cocok denganmu
          </ButtonLink>
          {isAdmin ? null : (
            <ButtonLink to="/reservasi" size="lg" variant="secondary">
              Reservasi meja
            </ButtonLink>
          )}
          {settings?.instagram_handle ? (
            <ButtonAnchor
              href={`https://instagram.com/${settings.instagram_handle.replace(/^@/, '')}`}
              size="lg"
              variant="ghost"
            >
              <InstagramLogoIcon size={20} aria-hidden />
              {settings.instagram_handle.startsWith('@')
                ? settings.instagram_handle
                : `@${settings.instagram_handle}`}
            </ButtonAnchor>
          ) : null}
        </div>

        <div className="relative mt-20 sm:mt-24">
          <img
            src="/illustrations/cat-face.webp"
            alt=""
            className="absolute right-4 bottom-full -z-10 w-24 translate-y-[38%] sm:right-12 sm:w-32 lg:right-36 lg:w-40"
          />
          <div className="rounded-card border border-line bg-white p-2.5 shadow-raised md:p-4">
            <CatGallery cats={items} />
          </div>
          <img
            src="/illustrations/boncil.webp"
            alt=""
            className="absolute -bottom-7 -left-27 hidden w-35 min-[100rem]:block"
          />
        </div>
      </section>

      <RevealSection className="wrap pt-24 lg:pt-36">
        <h2 className="max-w-4xl text-3xl leading-[1.1] text-ink sm:text-4xl lg:text-[3.25rem]">
          Kopi, kucing, dan kalau cocok, adopsi.
        </h2>

        <div className="mt-8 grid gap-5 lg:mt-10 lg:grid-cols-[1.4fr_1fr]">
          <article className="group relative flex min-h-[26rem] flex-col justify-between overflow-hidden rounded-card bg-ink shadow-raised sm:min-h-[30rem] lg:row-span-2 lg:min-h-full">
            {!isMockMode && menus.isPending ? (
              <div className="flex flex-1 flex-col justify-between p-5 sm:p-7" aria-hidden>
                <div className="flex items-start justify-between gap-3">
                  <div className="h-8 w-28 rounded-control bg-white/10" />
                  <div className="h-9 w-24 rounded-control bg-white/10" />
                </div>
                <div className="mt-auto space-y-3 pt-16">
                  <div className="h-10 w-2/3 rounded-control bg-white/15" />
                  <div className="h-5 w-full max-w-md rounded-control bg-white/10" />
                  <div className="h-11 w-48 rounded-control bg-white/15" />
                </div>
              </div>
            ) : (
              <>
                {featuredPhoto ? (
                  <img
                    src={featuredPhoto}
                    alt={featuredMenu ? `Foto ${featuredMenu.name}` : 'Kopi di Bilik Kucing'}
                    width={960}
                    height={720}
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
                      'absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100',
                    )}
                  />
                ) : null}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/45 to-ink/20"
                />
                <div className="relative z-10 flex items-start justify-between gap-3 p-5 sm:p-7">
                  {featuredMenu?.is_best_seller ? (
                    <span className="inline-flex items-center gap-1.5 rounded-control bg-tang px-3 py-1.5 text-sm font-semibold text-ink shadow-raised">
                      <StarIcon size={15} weight="fill" aria-hidden />
                      Best seller
                    </span>
                  ) : (
                    <span />
                  )}
                  {featuredMenu ? (
                    <p className="rounded-control bg-white/95 px-3.5 py-1.5 font-display text-xl font-extrabold text-ink tabular-nums shadow-raised sm:text-2xl">
                      {featuredHasPriceSpread ? (
                        <span className="mr-1.5 font-sans text-xs font-semibold text-body">
                          Mulai
                        </span>
                      ) : null}
                      {rupiah(featuredMenu.price)}
                    </p>
                  ) : null}
                </div>
                <div className="relative z-10 mt-auto p-5 pt-16 sm:p-7">
                  <h3 className="text-3xl leading-[1.05] tracking-tight text-white sm:text-4xl lg:text-[2.75rem]">
                    {featuredMenu ? featuredMenu.name : isMockMode ? 'Ngopi dulu' : 'Menu kafe'}
                  </h3>
                  {featuredDescription ? (
                    <p className="mt-2.5 max-w-md text-[15px] leading-relaxed text-cream/85 sm:text-base">
                      {featuredDescription}
                    </p>
                  ) : null}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-4">
                    <Link
                      to="/menu"
                      className="inline-flex min-h-11 items-center gap-2 rounded-control bg-white px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-cream"
                    >
                      Semua menu dan promo
                      <ArrowRightIcon
                        size={16}
                        weight="bold"
                        aria-hidden
                        className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                      />
                    </Link>
                    {featuredMenu ? (
                      <span className="text-sm font-medium text-cream/80">
                        {featuredMenu.category}
                        {featuredVariants.length > 1
                          ? ` · ${featuredVariants.map((v) => v.label).join(' / ')}`
                          : ''}
                      </span>
                    ) : null}
                  </div>
                </div>
              </>
            )}
          </article>

          <FeatureCard
            title={
              residents.length > 0
                ? `${residents.map((cat) => cat.name).join(', ')} tinggal di sini`
                : 'Ada yang tinggal tetap di sini'
            }
            text="Penghuni tetap kafe. Boleh diajak main, tapi tidak dibuka untuk adopsi."
            className="max-lg:mt-24"
          >
            <img
              src="/illustrations/maya.webp"
              alt=""
              loading="lazy"
              className="absolute right-6 bottom-full w-14 translate-y-2 lg:w-16"
            />
            {residents.length > 0 ? (
              <ul className="mt-5 grid grid-cols-3 gap-2 rounded-lg bg-white p-3">
                {residents.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      to={catPath(cat)}
                      className="flex min-h-11 flex-col items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline sm:flex-row sm:gap-2.5"
                    >
                      <img
                        src={
                          isMockMode
                            ? (localCatPhoto(cat.name, true) ??
                              sizedPhoto(catPhotoThumb(primaryPhoto(cat) ?? ''), 120))
                            : sizedPhoto(catPhotoThumb(primaryPhoto(cat) ?? ''), 120)
                        }
                        onError={onPhotoError}
                        alt=""
                        loading="lazy"
                        className="size-11 rounded-photo object-cover"
                      />
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </FeatureCard>

          <FeatureCard
            title="Temukan Kucing yang Cocok denganmu"
            text="Kirim pengajuan dari profil kucing. Pengelola membacanya dulu, lalu menghubungimu lewat WhatsApp."
          >
            <Link to="/adopsi#alur" className={cardLink}>
              Baca alur adopsi
            </Link>
          </FeatureCard>
        </div>
      </RevealSection>

      <MeetTheCats cats={items} />
      <CafeStory />
      <PartnerShelters />

      {isAdmin ? null : screening && topPick ? (
        <RevealSection className="wrap pt-24 lg:pt-36">
          <div className="flex flex-col justify-between gap-x-12 gap-y-6 rounded-card bg-primary p-6 text-body sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="text-3xl leading-[1.1] text-ink sm:text-4xl">
                {topPick.cat.name} paling mendekati jawabanmu
              </h2>
              <p className="mt-3 leading-relaxed lg:text-lg">
                Dari screening terakhirmu. Lihat tiga teratas beserta alasannya, atau urutkan galeri
                dari yang paling cocok.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <ButtonLink to="/kuis" variant="light" size="lg">
                Lihat rekomendasiku
              </ButtonLink>
              <Link
                to="/adopsi?urut=cocok"
                className="inline-flex min-h-11 items-center justify-center font-semibold text-ink underline underline-offset-4"
              >
                Urutkan galeri
              </Link>
            </div>
          </div>
        </RevealSection>
      ) : (
        <RevealSection className="wrap pt-24 lg:pt-36">
          <div className="flex flex-col justify-between gap-x-12 gap-y-4 lg:flex-row lg:items-end">
            <h2 className="max-w-2xl text-3xl leading-[1.1] text-ink sm:text-4xl lg:text-[3.25rem]">
              Belum tahu kucing mana yang cocok?
            </h2>
            <p className="max-w-md leading-relaxed text-body lg:text-lg">
              Jawab {quizSteps.length} pertanyaan tentang rumah dan kebiasaanmu. Hasilnya tiga
              kucing beserta alasannya.
            </p>
          </div>
          <div className="relative mt-28 lg:mt-30">
            <img
              src="/illustrations/dusty.webp"
              alt=""
              loading="lazy"
              className="absolute right-6 bottom-full z-10 w-30 translate-y-[18%] sm:w-36 lg:right-1/4 lg:w-42"
            />
            <QuestionCard
              index={0}
              selected={[]}
              headingLevel="h3"
              onSelect={(option) => navigate('/kuis', { state: { housing_type: option } })}
            />
          </div>
        </RevealSection>
      )}

      <LatestArticles />

      <RevealSection
        className={cn(
          'wrap grid items-center gap-x-16 gap-y-28 pt-24 pb-20 lg:pt-36 lg:pb-32',
          showVisitPhoto && 'lg:grid-cols-2',
        )}
      >
        <div>
          {!isMockMode && settingsQuery.isPending ? (
            <div aria-hidden className="shimmer h-10 max-w-md rounded-control" />
          ) : (
            <h2 className="text-3xl leading-[1.12] text-ink sm:text-4xl lg:text-[2.75rem]">
              {settings?.opening_hours ||
                (isMockMode
                  ? 'Selasa sampai Minggu, 12.00 sampai 21.00'
                  : settings?.cafe_name || 'Kunjungi kami')}
            </h2>
          )}
          <p className="mt-4 max-w-lg leading-relaxed text-body lg:text-lg">
            Bisa langsung datang, atau pesan meja dulu. Kode reservasi muncul setelah formulir
            terkirim.
          </p>
          <dl className="mt-6 grid gap-x-8 gap-y-4 text-[15px] sm:grid-cols-2">
            <div className="border-t border-line pt-3">
              <dt className="font-semibold">Alamat</dt>
              <dd className="mt-1 leading-relaxed text-body">{settings?.address}</dd>
            </div>
            <div className="border-t border-line pt-3">
              <dt className="font-semibold">Kontak</dt>
              <dd className="mt-1 leading-relaxed text-body">
                {settings ? (
                  <a
                    href={waLink(settings.whatsapp_number, 'Halo Bilik Kucing, saya mau tanya.')}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-ink"
                  >
                    Chat WhatsApp
                  </a>
                ) : null}
                {settings?.instagram_handle ? `, ${settings.instagram_handle}` : ''}
              </dd>
            </div>
            {htm ? (
              <div className="border-t border-line pt-3 sm:col-span-2">
                <dt className="font-semibold">HTM Catroom Area</dt>
                <dd className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 leading-relaxed text-body">
                  {htm.priceLabel ? (
                    <span className="font-semibold text-ink tabular-nums">{htm.priceLabel}</span>
                  ) : null}
                  {htm.promos.length > 0 ? (
                    <Link
                      to="/menu#htm"
                      className="inline-flex min-h-11 items-center gap-1 font-semibold text-green underline underline-offset-4 hover:decoration-2 sm:min-h-8"
                    >
                      Tersedia {htm.promos.length} paket hemat
                    </Link>
                  ) : null}
                  {htm.note && htm.promos.length === 0 ? <span>{htm.note}</span> : null}
                </dd>
              </div>
            ) : null}
          </dl>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            {isAdmin ? null : <ButtonLink to="/reservasi">Reservasi meja</ButtonLink>}
            {settings ? (
              <ButtonAnchor href={mapsLink(settings)} variant="secondary">
                Buka di Google Maps
              </ButtonAnchor>
            ) : null}
          </div>
        </div>
        {showVisitPhoto ? (
          <div className="relative">
            <img
              src="/illustrations/petsy.webp"
              alt=""
              loading="lazy"
              className="absolute right-8 bottom-full z-10 w-20 translate-y-[18%] lg:w-28"
            />
            {!isMockMode && settings?.hero_image_url ? (
              <img
                src={sizedPhoto(settings.hero_image_url, 960)}
                alt={`Suasana ${settings.cafe_name}`}
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.style.display = 'none';
                }}
                className="aspect-3/2 w-full rounded-photo object-cover object-[50%_30%] shadow-raised"
              />
            ) : (
              <img
                src="/media/cafe/hero-people-960.webp"
                srcSet="/media/cafe/hero-people-480.webp 480w, /media/cafe/hero-people-960.webp 960w"
                sizes="(min-width: 1024px) 600px, 100vw"
                alt="Pengunjung memangku kucing di Bilik Kucing"
                loading="lazy"
                className="aspect-3/2 w-full rounded-photo object-cover object-[50%_30%] shadow-raised"
              />
            )}
          </div>
        ) : null}
      </RevealSection>

      <Faq settings={settings} />
    </>
  );
}
