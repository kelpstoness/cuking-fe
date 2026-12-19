import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api, isMockMode } from '@/lib/api';
import {
  ArrowRightIcon,
  CaretDownIcon,
  CatIcon,
  ChatsCircleIcon,
  CoffeeIcon,
  HandHeartIcon,
  HouseLineIcon,
  MapPinIcon,
} from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import { RevealSection } from '@/components/ui/Reveal';
import { CatCard } from '@/features/cats/CatCard';
import { useArticles } from '@/features/articles/useArticles';
import { fadeIn, onPhotoError, sizedPhoto } from '@/lib/catPhoto';
import { parseCatAreaHtm } from '@/lib/catAreaHtm';
import { tanggal } from '@/lib/format';
import { useJsonLd } from '@/lib/useJsonLd';
import { faqSchema } from '@/lib/structuredData';
import type { Cat, SiteSettings } from '@/types/domain';

const moreLink =
  'inline-flex min-h-11 items-center gap-2 font-semibold text-green underline underline-offset-4 hover:decoration-2';

function SectionHead({ title, text, link }: { title: string; text?: string; link?: ReactLink }) {
  return (
    <div className="flex flex-col justify-between gap-x-12 gap-y-4 lg:flex-row lg:items-end">
      <div className="max-w-2xl">
        <h2 className="text-3xl leading-[1.1] text-ink sm:text-4xl lg:text-[3.25rem]">{title}</h2>
        {text ? <p className="mt-4 leading-relaxed text-body lg:text-lg">{text}</p> : null}
      </div>
      {link ? (
        <Link to={link.to} className={moreLink}>
          {link.label}
          <ArrowRightIcon size={18} weight="bold" aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}

type ReactLink = { to: string; label: string };

/** Kucing yang masih di kafe atau menunggu rumah. Yang sudah diadopsi tidak ikut. */
export function MeetTheCats({ cats }: { cats: Cat[] }) {
  const shown = cats.filter((cat) => cat.status !== 'Diadopsi').slice(0, 8);
  if (shown.length === 0) return null;
  return (
    <RevealSection className="wrap pt-24 lg:pt-36">
      <SectionHead
        title="Kenalan dulu dengan kucingnya"
        text="Tiap kucing punya profil sendiri: umur, sifat, vaksin, dan steril. Yang berstatus Tersedia bisa kamu ajukan untuk diadopsi."
        link={{ to: '/adopsi', label: 'Lihat semua kucing' }}
      />
      {/* Digeser ke samping di ponsel supaya beranda tidak jadi daftar panjang. */}
      <ul className="-mx-5 mt-10 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {shown.map((cat) => (
          <li key={cat.id} className="w-[78%] shrink-0 snap-start sm:w-auto">
            <CatCard cat={cat} />
          </li>
        ))}
      </ul>
    </RevealSection>
  );
}

const storyPoints = [
  {
    icon: CoffeeIcon,
    text: 'Ada yang datang untuk kopi dan waffle. Ada yang datang karena sedang mencari kucing untuk dibawa pulang. Di Bilik Kucing, keduanya duduk di ruangan yang sama.',
  },
  {
    icon: CatIcon,
    text: 'Kucing di sini tidak semuanya sama statusnya. Penghuni tetap tinggal di kafe dan boleh diajak main. Yang lain sedang menunggu rumah, dan cerita serta kondisi kesehatannya bisa kamu baca dulu di galeri sebelum bertemu langsung.',
  },
  {
    icon: ChatsCircleIcon,
    text: 'Adopsi di sini tidak lewat tombol beli. Kamu mengirim pengajuan, pengelola membacanya, lalu mengajak ngobrol lewat WhatsApp sebelum ada keputusan. Tidak ada pembayaran di situs.',
  },
];

/** Cara kafe ini bekerja, ditulis dari fakta yang ada di situs. */
export function CafeStory() {
  return (
    <RevealSection className="wrap grid gap-x-16 gap-y-10 pt-24 lg:grid-cols-[1fr_1.2fr] lg:pt-36">
      <div>
        <h2 className="text-3xl leading-[1.1] text-ink sm:text-4xl lg:text-[3.25rem]">
          Satu ruangan, dua alasan untuk datang
        </h2>
        {/* Foto asli kafe: pengunjung dan kucing di meja yang sama, inti dari judulnya. */}
        <figure className="relative mt-28 sm:mt-32">
          <img
            src="/illustrations/micah.webp"
            alt=""
            loading="lazy"
            className="absolute right-6 bottom-full w-28 translate-y-[22%] sm:w-36"
          />
          <img
            src="/media/cafe/interior-2-960.webp"
            srcSet="/media/cafe/interior-2-640.webp 640w, /media/cafe/interior-2-960.webp 960w"
            sizes="(min-width: 1024px) 40vw, 100vw"
            width={960}
            height={720}
            alt="Pengunjung memangku kucing berbulu panjang di meja Bilik Kucing"
            loading="lazy"
            className="aspect-4/3 w-full rounded-photo object-cover"
          />
        </figure>
      </div>
      <div className="grid content-start gap-7 leading-relaxed text-body lg:pt-2 lg:text-lg">
        <ul className="grid gap-7">
          {storyPoints.map(({ icon: Icon, text }) => (
            <li key={text} className="grid grid-cols-[auto_1fr] items-start gap-4 sm:gap-5">
              <span className="grid size-12 place-items-center rounded-full bg-mint text-green-dark">
                <Icon size={24} weight="duotone" aria-hidden />
              </span>
              <p className="pt-1.5">{text}</p>
            </li>
          ))}
        </ul>
        <Link to="/adopsi#alur" className={`${moreLink} sm:ml-17`}>
          Baca alur adopsi lengkap
          <ArrowRightIcon size={18} weight="bold" aria-hidden />
        </Link>
      </div>
    </RevealSection>
  );
}

export function PartnerShelters() {
  const shelters = useQuery({ queryKey: ['shelters'], queryFn: () => api.shelters.list() });
  const shown = (shelters.data ?? []).filter((row) => row.is_active).slice(0, 3);
  if (shown.length === 0) return null;

  return (
    <RevealSection className="wrap pt-24 lg:pt-36">
      <SectionHead
        title="Mitra shelter kami"
        text="Kucing rescue di kafe dirawat dulu oleh shelter mitra. Kenali ceritanya atau dukung mereka lewat donasi langsung."
        link={{ to: '/tentang#shelter', label: 'Cerita & donasi shelter' }}
      />
      <ul
        className={cn(
          'mt-10 grid gap-5',
          shown.length === 2 && 'md:grid-cols-2',
          shown.length >= 3 && 'md:grid-cols-2 lg:grid-cols-3',
        )}
      >
        {shown.map((row) => (
          <li key={row.id}>
            <article
              className={cn(
                'flex h-full flex-col overflow-hidden rounded-card border border-line bg-white shadow-raised',
                shown.length === 1 && 'md:grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.2fr)]',
              )}
            >
              <div className="relative bg-primary/35">
                {row.photo_url ? (
                  <img
                    src={sizedPhoto(row.photo_url, 720)}
                    alt={`Foto ${row.name}`}
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.style.display = 'none';
                    }}
                    className={cn(
                      'aspect-16/10 w-full object-cover',
                      shown.length === 1 && 'md:aspect-auto md:h-full',
                    )}
                  />
                ) : (
                  <div
                    className={cn(
                      'flex aspect-16/10 w-full flex-col items-center justify-center gap-2 p-6 text-center',
                      shown.length === 1 && 'md:aspect-auto md:h-full',
                    )}
                  >
                    <span className="grid size-12 place-items-center rounded-full bg-white text-green shadow-xs">
                      <HouseLineIcon size={24} weight="duotone" aria-hidden />
                    </span>
                  </div>
                )}
                {(row.donation_accounts?.length ?? 0) > 0 ? (
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-control bg-tang px-2.5 py-1 text-xs font-semibold text-ink shadow-xs">
                    <HandHeartIcon size={14} weight="fill" aria-hidden />
                    Buka donasi
                  </span>
                ) : null}
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3 className="text-xl leading-snug text-ink sm:text-2xl">{row.name}</h3>
                <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-body">
                  {row.story}
                </p>
                {row.address ? (
                  <p className="mt-3 flex items-start gap-1.5 text-sm text-mute">
                    <MapPinIcon size={16} className="mt-0.5 shrink-0 text-green" aria-hidden />
                    <span className="line-clamp-2">{row.address}</span>
                  </p>
                ) : null}
                <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-sm font-semibold">
                  <Link
                    to={`/tentang#shelter-${row.id}`}
                    className="inline-flex min-h-11 items-center gap-1 text-green underline-offset-4 hover:underline sm:min-h-8"
                  >
                    Cerita & donasi
                    <ArrowRightIcon size={15} weight="bold" aria-hidden />
                  </Link>
                  <Link
                    to={`/adopsi?shelter=${row.id}`}
                    className="inline-flex min-h-11 items-center text-ink underline-offset-4 hover:underline sm:min-h-8"
                  >
                    Lihat kucing
                  </Link>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </RevealSection>
  );
}

export function LatestArticles() {
  const articles = useArticles();
  const latest = (articles.data ?? [])
    .filter((row) => row.status === 'Terbit')
    .sort((a, b) => (b.published_at ?? '').localeCompare(a.published_at ?? ''))
    .slice(0, 3);
  if (latest.length === 0) return null;
  return (
    <RevealSection className="wrap pt-24 lg:pt-36">
      <SectionHead
        title="Catatan dari kafe"
        text="Soal merawat kucing, menyiapkan rumah sebelum adopsi, dan keseharian di Bilik Kucing."
        link={{ to: '/artikel', label: 'Semua artikel' }}
      />
      <ul className="mt-10 grid gap-5 md:grid-cols-3">
        {latest.map((article) => (
          <li key={article.id}>
            <article className="group relative h-full overflow-hidden rounded-card border border-line bg-white transition-shadow hover:shadow-raised">
              {article.cover_image_url ? (
                <div className="aspect-16/10 overflow-hidden bg-track">
                  <img
                    src={sizedPhoto(article.cover_image_url, 720)}
                    alt=""
                    loading="lazy"
                    onError={onPhotoError}
                    onLoad={fadeIn.onLoad}
                    className={`${fadeIn.className} size-full object-cover`}
                  />
                </div>
              ) : null}
              <div className="p-5">
                <p className="text-sm text-mute">{tanggal(article.published_at)}</p>
                <h3 className="mt-2 text-xl leading-snug text-ink">
                  <Link to={`/artikel/${article.slug}`} className="after:absolute after:inset-0">
                    {article.title}
                  </Link>
                </h3>
                {article.excerpt ? (
                  <p className="mt-2 line-clamp-3 leading-relaxed text-body">{article.excerpt}</p>
                ) : null}
              </div>
            </article>
          </li>
        ))}
      </ul>
    </RevealSection>
  );
}

/** Hanya pertanyaan yang jawabannya sudah pasti dari data dan alur di situs. */
function faqItems(settings: SiteSettings | undefined) {
  const items = [
    {
      question: 'Perlu reservasi sebelum datang?',
      answer:
        'Tidak wajib. Kamu bisa langsung datang, atau pesan meja lewat halaman Reservasi. Kode reservasi muncul setelah formulir terkirim.',
    },
    {
      question: 'Apakah semua kucing di kafe bisa diadopsi?',
      answer:
        'Tidak. Sebagian adalah penghuni tetap kafe dan tidak dibuka untuk adopsi. Kucing yang bisa diajukan berstatus Tersedia di galeri.',
    },
    {
      question: 'Bagaimana cara mengadopsi kucing di Bilik Kucing?',
      answer:
        'Pilih kucing di galeri, kirim pengajuan dari profilnya, lalu tunggu pengelola meninjau. Pengelola menghubungimu lewat WhatsApp untuk mengatur jadwal bertemu.',
    },
    {
      question: 'Apakah ada pembayaran di situs?',
      answer:
        'Tidak. Situs ini hanya untuk pengajuan dan reservasi. Hal lain dibicarakan langsung dengan pengelola.',
    },
    {
      question: 'Harus isi screening sebelum mengajukan adopsi?',
      answer:
        'Tidak wajib. Screening berisi sepuluh pertanyaan soal rumah dan kebiasaanmu. Jawabannya ikut terkirim bersama pengajuan dan membantu pengelola mengenalmu.',
    },
    {
      question: 'Bagaimana memantau status pengajuan adopsi?',
      answer: 'Masuk ke akunmu, lalu buka Akun saya di bagian Pengajuan adopsi.',
    },
  ];
  const htm = parseCatAreaHtm(settings);
  if (htm) {
    items.unshift({
      question: 'Berapa HTM masuk Catroom Area?',
      answer: `${htm.summary}. Dibayar langsung di kasir.`,
    });
  }
  if (settings?.opening_hours) {
    items.unshift({
      question: 'Jam berapa Bilik Kucing buka?',
      answer: settings.opening_hours,
    });
  }
  return items;
}

export function Faq({ settings }: { settings: SiteSettings | undefined }) {
  // FAQ dikelola admin di /admin/faq. Mode live hanya memakai data dari server;
  // daftar bawaan hanya dipakai di mode mock ketika server kosong atau gagal.
  const faqs = useQuery({ queryKey: ['faqs', 'public'], queryFn: () => api.faqs.list() });
  const fromServer = (faqs.data ?? [])
    .filter((row) => row.is_active)
    .sort((a, b) => a.display_order - b.display_order)
    .map(({ question, answer }) => ({ question, answer }));
  const items = isMockMode ? (fromServer.length > 0 ? fromServer : faqItems(settings)) : fromServer;
  const ready = Boolean(settings) && !faqs.isPending;
  useJsonLd('faq', ready && items.length > 0 ? faqSchema(items) : null);
  if (!isMockMode && (faqs.isPending || items.length === 0)) return null;
  return (
    <RevealSection
      id="faq"
      className="wrap scroll-mt-24 grid gap-x-16 gap-y-8 pt-4 pb-24 lg:grid-cols-[1fr_1.4fr] lg:pt-8 lg:pb-32"
    >
      <h2 className="text-3xl leading-[1.1] text-ink sm:text-4xl lg:text-[3.25rem]">
        Yang sering ditanyakan
      </h2>
      <div className="border-t border-line">
        {items.map((item) => (
          <details key={item.question} className="group border-b border-line">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold text-ink [&::-webkit-details-marker]:hidden">
              {item.question}
              <CaretDownIcon
                size={20}
                weight="bold"
                className="shrink-0 text-green transition-transform group-open:rotate-180 motion-reduce:transition-none"
                aria-hidden
              />
            </summary>
            <p className="pb-5 leading-relaxed text-body">{item.answer}</p>
          </details>
        ))}
      </div>
    </RevealSection>
  );
}
