import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useIsAdmin } from '@/features/auth/useIsAdmin';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  ChatsCircleIcon,
  CheckIcon,
  ClockIcon,
  CopyIcon,
  EyeSlashIcon,
  HandHeartIcon,
  HouseLineIcon,
  MapPinIcon,
  TicketIcon,
  WalletIcon,
} from '@phosphor-icons/react';
import { Button, ButtonAnchor, ButtonLink } from '@/components/ui/Button';
import { FormError, Input, Textarea } from '@/components/ui/Field';
import { StarRating } from '@/components/ui/StarRating';
import { PageHead } from '@/components/ui/PageHead';
import { parseCatAreaHtm } from '@/lib/catAreaHtm';
import { sizedPhoto } from '@/lib/catPhoto';
import { cn } from '@/lib/cn';
import { mapsEmbedUrl, mapsLink, waLink } from '@/lib/format';
import { usePageMeta } from '@/lib/usePageMeta';
import pageMeta from '@/seo/pages.json';
import { useReveal } from '@/lib/useReveal';
import { initials, team } from './team';

const limits = [
  {
    Icon: WalletIcon,
    title: 'Tidak ada pembayaran di situs',
    text: 'Reservasi dan adopsi tidak dipungut biaya di sini. Pesanan dibayar langsung di kasir.',
  },
  {
    Icon: EyeSlashIcon,
    title: 'Tidak memantau setelah adopsi',
    text: 'Setelah kucing pulang, situs ini tidak melacak kucing maupun pemiliknya.',
  },
  {
    Icon: ChatsCircleIcon,
    title: 'Semua lewat pengelola',
    text: 'Jadwal bertemu dan keputusan adopsi dibicarakan langsung dengan pengelola kafe.',
  },
];

export function AboutPage() {
  usePageMeta(pageMeta['/tentang'].title, pageMeta['/tentang'].description);

  const isAdmin = useIsAdmin();
  const settings = useSiteSettings();
  const htm = parseCatAreaHtm(settings.data);
  const mapEmbed = settings.data ? mapsEmbedUrl(settings.data) : null;
  const [name, setName] = useState('');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);

  const shelterRef = useReveal<HTMLElement>();
  const rulesRef = useReveal<HTMLElement>();
  const contactRef = useReveal<HTMLDivElement>();
  const catRules = settings.data?.cat_area_rules ?? [];
  const shelters = useQuery({ queryKey: ['shelters'], queryFn: () => api.shelters.list() });
  const activeShelters = (shelters.data ?? []).filter((row) => row.is_active);

  const copyAccount = async (key: string, accountNumber: string) => {
    try {
      await navigator.clipboard.writeText(accountNumber);
      setCopiedAccount(key);
      window.setTimeout(() => {
        setCopiedAccount((current) => (current === key ? null : current));
      }, 2000);
    } catch {
      // Abaikan jika browser memblokir clipboard API.
    }
  };

  const sendFeedback = async (event: React.FormEvent) => {
    event.preventDefault();
    if (rating === 0) {
      setError('Pilih bintang dulu.');
      return;
    }
    setError(null);
    setSending(true);
    try {
      // Nama boleh kosong di formulir, tapi cuking-be menolak nama di bawah 2
      // karakter. Pengunjung anonim dikirim dengan sebutan umum.
      await api.feedback.create({
        customer_name: name.trim() || 'Pengunjung',
        rating,
        comment,
      });
      setSent(true);
      setRating(0);
      setComment('');
      setName('');
    } catch {
      setError('Ulasan gagal dikirim. Coba lagi.');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <div className="wrap pt-10 sm:pt-14">
        <PageHead
          title="Kafe yang lahir dari kebiasaan menampung kucing"
          description="Buka sejak Januari 2023 di Kukusan, Beji, Depok. Awalnya menampung kucing yang ditemukan di jalan, lalu memberi mereka ruang untuk bertemu orang."
        />
        <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-[1.6fr_1fr] md:gap-5">
          <img
            src="/media/cafe/hero-interior.webp"
            alt="Ruang utama Bilik Kucing"
            className="col-span-2 aspect-3/2 w-full rounded-photo object-cover md:col-span-1 md:row-span-2 md:aspect-auto md:h-full"
          />
          <img
            src="/media/cafe/interior-2-960.webp"
            alt="Pengunjung di meja ruang utama"
            className="aspect-3/2 w-full rounded-photo object-cover"
          />
          <img
            src="/media/cafe/interior-4.webp"
            alt="Tulisan di kaca depan Bilik Kucing"
            className="aspect-3/2 w-full rounded-photo object-cover"
          />
        </div>
      </div>

      <section className="wrap grid gap-x-16 gap-y-8 pt-16 md:grid-cols-2 lg:pt-24">
        <div>
          <h2 className="text-3xl text-ink">Asal kucing di sini</h2>
          <p className="mt-3 max-w-lg leading-[1.75] text-body">
            Ada yang ditemukan di jalan, diserahkan pemilik lama, atau diselamatkan dari peternakan.
            Sebagian tinggal permanen di kafe.
          </p>
          {activeShelters.length > 0 ? (
            <a
              href="#shelter"
              className="group mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold text-green underline underline-offset-4 hover:decoration-2"
            >
              Kenali {activeShelters.length} mitra shelter
              <ArrowRightIcon
                size={16}
                weight="bold"
                aria-hidden
                className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            </a>
          ) : null}
        </div>
        <aside className="self-start rounded-card border border-line bg-white p-5 sm:p-7 md:sticky md:top-28">
          <h2 className="text-2xl text-ink sm:text-3xl">Yang tidak kami lakukan</h2>
          <ul className="mt-5 grid gap-5">
            {limits.map(({ Icon, title, text }) => (
              <li key={title} className="flex gap-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-track text-body">
                  <Icon size={20} aria-hidden />
                </span>
                <div>
                  <h3 className="font-sans text-base font-semibold tracking-normal text-ink">
                    {title}
                  </h3>
                  <p className="mt-0.5 text-[15px] leading-relaxed text-body">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </aside>
      </section>

      {activeShelters.length > 0 ? (
        <section
          id="shelter"
          ref={shelterRef}
          aria-labelledby="judul-shelter"
          className="reveal wrap scroll-mt-24 pt-20 lg:pt-28"
        >
          <div className="max-w-2xl">
            <h2
              id="judul-shelter"
              className="text-3xl leading-[1.08] text-ink sm:text-4xl lg:text-[2.75rem]"
            >
              Mitra shelter
            </h2>
            <p className="mt-3 leading-relaxed text-body lg:text-lg">
              Kucing rescue di sini dirawat dulu oleh para pengelola shelter sebelum bertemu pemilik
              baru. Baca ceritanya atau bantu operasional mereka lewat donasi langsung.
            </p>
          </div>

          <div className="mt-10 grid gap-8">
            {activeShelters.map((row) => (
              <article
                key={row.id}
                id={`shelter-${row.id}`}
                className="grid scroll-mt-28 overflow-hidden rounded-card border border-line bg-white shadow-raised lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.4fr)]"
              >
                {row.photo_url ? (
                  <div className="relative bg-track">
                    <img
                      src={sizedPhoto(row.photo_url, 960)}
                      alt={`Foto ${row.name}`}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.style.display = 'none';
                      }}
                      className="aspect-4/3 h-full w-full object-cover lg:aspect-auto"
                    />
                  </div>
                ) : (
                  <div className="flex min-h-56 flex-col items-center justify-center gap-3 bg-primary/35 p-8 text-center lg:min-h-full">
                    <span className="grid size-16 place-items-center rounded-full bg-white text-green shadow-xs">
                      <HouseLineIcon size={32} weight="duotone" aria-hidden />
                    </span>
                    <p className="max-w-[16ch] font-display text-xl font-extrabold leading-tight text-ink">
                      {row.name}
                    </p>
                  </div>
                )}

                <div className="flex flex-col p-6 sm:p-8 lg:p-10">
                  <h3 className="text-2xl leading-tight text-ink sm:text-3xl">{row.name}</h3>
                  <p className="mt-3 max-w-prose leading-[1.75] text-body">{row.story}</p>

                  {row.address || row.google_maps_url || row.contact_info ? (
                    <dl className="mt-6 grid gap-4 border-t border-line pt-5 text-sm sm:grid-cols-2">
                      {row.address || row.google_maps_url ? (
                        <div>
                          <dt className="flex items-center gap-1.5 text-mute">
                            <MapPinIcon size={16} className="text-green" aria-hidden />
                            Lokasi
                          </dt>
                          <dd className="mt-1 space-y-1 text-ink">
                            {row.address ? (
                              <p className="leading-relaxed font-medium">{row.address}</p>
                            ) : null}
                            {row.google_maps_url ? (
                              <a
                                href={row.google_maps_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex min-h-11 items-center gap-1 font-semibold text-green underline-offset-4 hover:underline sm:min-h-8"
                              >
                                Buka di Google Maps
                                <ArrowUpRightIcon size={14} weight="bold" aria-hidden />
                              </a>
                            ) : null}
                          </dd>
                        </div>
                      ) : null}
                      {row.contact_info ? (
                        <div>
                          <dt className="flex items-center gap-1.5 text-mute">
                            <ChatsCircleIcon size={16} className="text-green" aria-hidden />
                            Kontak
                          </dt>
                          <dd className="mt-1 leading-relaxed font-medium break-words text-ink">
                            {row.contact_info}
                          </dd>
                        </div>
                      ) : null}
                    </dl>
                  ) : null}

                  {(row.donation_accounts?.length ?? 0) > 0 ? (
                    <div className="mt-6 border-t border-line pt-5">
                      <p className="flex items-center gap-2 font-semibold text-ink">
                        <HandHeartIcon
                          size={20}
                          weight="duotone"
                          className="text-green"
                          aria-hidden
                        />
                        Donasi langsung ke shelter
                      </p>
                      <ul className="mt-3 grid gap-2.5">
                        {(row.donation_accounts ?? []).map((acc, index) => {
                          const key = `${row.id}-${index}`;
                          const copied = copiedAccount === key;
                          return (
                            <li
                              key={key}
                              className="flex flex-wrap items-center justify-between gap-3 rounded-control bg-cream px-4 py-3"
                            >
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                <span className="inline-flex items-center rounded-md bg-ink px-2 py-0.5 text-xs font-semibold text-white">
                                  {acc.bank_name}
                                </span>
                                <span className="font-display text-base font-extrabold tracking-wide text-ink tabular-nums">
                                  {acc.account_number}
                                </span>
                                <span className="text-sm text-body">a.n. {acc.account_name}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => void copyAccount(key, acc.account_number)}
                                className="inline-flex min-h-11 items-center gap-1.5 rounded-control border border-line bg-white px-3 text-sm font-semibold text-ink transition-colors hover:border-green sm:min-h-9"
                              >
                                {copied ? (
                                  <>
                                    <CheckIcon
                                      size={15}
                                      weight="bold"
                                      className="text-green"
                                      aria-hidden
                                    />
                                    Tersalin
                                  </>
                                ) : (
                                  <>
                                    <CopyIcon size={15} aria-hidden />
                                    Salin
                                  </>
                                )}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ) : null}

                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-6 lg:mt-auto">
                    <ButtonLink to={`/adopsi?shelter=${row.id}`}>
                      Lihat kucing dari {row.name}
                    </ButtonLink>
                    {row.google_maps_url ? (
                      <ButtonAnchor href={row.google_maps_url} variant="secondary">
                        Petunjuk arah
                      </ButtonAnchor>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {catRules.length > 0 ? (
        <section
          id="aturan-catroom"
          ref={rulesRef}
          aria-labelledby="judul-aturan-catroom"
          className="reveal wrap scroll-mt-24 pt-20 lg:pt-28"
        >
          <div className="grid items-start gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)]">
            <div className="flex flex-col items-start lg:sticky lg:top-28">
              <h2
                id="judul-aturan-catroom"
                className="text-3xl leading-[1.08] text-ink sm:text-4xl lg:text-[2.75rem]"
              >
                Aturan masuk Catroom
              </h2>
              <p className="mt-3 max-w-sm leading-relaxed text-body">
                Aturan singkat supaya kucing tetap nyaman dan kunjunganmu aman selama bermain di
                area kucing.
              </p>
              {isAdmin ? null : (
                <ButtonLink to="/reservasi" variant="secondary" className="mt-6">
                  Reservasi Catroom Area
                </ButtonLink>
              )}
              <img
                src="/illustrations/micah.webp"
                alt=""
                loading="lazy"
                className="mt-10 hidden w-48 lg:block"
              />
            </div>
            <div className="relative max-lg:mt-14">
              <img
                src="/illustrations/micah.webp"
                alt=""
                loading="lazy"
                className="pointer-events-none absolute right-5 bottom-full w-28 translate-y-[16%] lg:hidden"
              />
              <div className="rounded-card border border-line bg-white px-5 py-2 sm:px-7">
                <ol>
                  {catRules.map((rule, index) => (
                    <li
                      key={`${rule.title}-${index}`}
                      className="grid grid-cols-[2rem_1fr] items-baseline gap-x-4 border-t border-line py-4 first:border-t-0"
                    >
                      <span className="font-display text-sm font-extrabold text-green tabular-nums">
                        {index + 1}
                      </span>
                      <div>
                        <h3 className="font-sans text-base leading-snug font-semibold tracking-normal text-ink sm:text-lg">
                          {rule.title}
                        </h3>
                        {rule.description ? (
                          <p className="mt-1 text-[15px] leading-relaxed text-body">
                            {rule.description}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <div ref={contactRef} className="reveal wrap pt-20 pb-16 lg:pt-28 lg:pb-20">
        <section className="grid items-start gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div>
            <h2 className="text-3xl text-ink">Mampir atau tanya</h2>
            <dl className="mt-5 border-b border-line text-[15px]">
              <div className="border-t border-line py-3.5">
                <dt className="flex items-center gap-2 text-mute">
                  <MapPinIcon size={18} className="text-green" aria-hidden />
                  Alamat
                </dt>
                <dd className="mt-0.5 pl-6.5 font-semibold">{settings.data?.address}</dd>
              </div>
              <div className="border-t border-line py-3.5">
                <dt className="flex items-center gap-2 text-mute">
                  <ClockIcon size={18} className="text-green" aria-hidden />
                  Jam buka
                </dt>
                <dd className="mt-0.5 pl-6.5 font-semibold">{settings.data?.opening_hours}</dd>
              </div>
              {htm ? (
                <div className="border-t border-line py-3.5">
                  <dt className="flex items-center gap-2 text-mute">
                    <TicketIcon size={18} className="text-green" aria-hidden />
                    HTM Catroom Area
                  </dt>
                  <dd className="mt-0.5 pl-6.5">
                    {htm.priceLabel ? (
                      <span className="block font-semibold tabular-nums">{htm.priceLabel}</span>
                    ) : null}
                    {htm.promos.length > 0 ? (
                      <Link
                        to="/menu#htm"
                        className="group mt-1 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-green underline-offset-4 hover:underline sm:min-h-8"
                      >
                        Tersedia {htm.promos.length} paket hemat di Menu
                        <ArrowRightIcon
                          size={14}
                          weight="bold"
                          aria-hidden
                          className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                        />
                      </Link>
                    ) : null}
                    {htm.note ? (
                      <p
                        className={cn(
                          'text-sm leading-relaxed text-body',
                          (htm.priceLabel || htm.promos.length > 0) && 'mt-1',
                        )}
                      >
                        {htm.note}
                      </p>
                    ) : null}
                  </dd>
                </div>
              ) : null}
            </dl>
            {settings.data ? (
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <ButtonAnchor
                  href={waLink(
                    settings.data.whatsapp_number,
                    'Halo Bilik Kucing, saya mau tanya sesuatu.',
                  )}
                >
                  Chat WhatsApp
                </ButtonAnchor>
                <ButtonAnchor href={mapsLink(settings.data)} variant="secondary">
                  Buka di Google Maps
                </ButtonAnchor>
              </div>
            ) : null}
          </div>

          {settings.data && mapEmbed ? (
            <figure className="overflow-hidden rounded-card border border-line bg-white p-2 shadow-raised lg:mt-1">
              <div className="relative aspect-16/10 w-full overflow-hidden rounded-photo bg-track lg:aspect-4/3">
                <iframe
                  title={`Peta lokasi ${settings.data.cafe_name}`}
                  src={mapEmbed}
                  width={640}
                  height={480}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0"
                />
              </div>
              <figcaption className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-2 pt-2.5 pb-1 text-sm">
                <span className="flex min-w-0 items-center gap-1.5 font-medium text-ink">
                  <MapPinIcon size={16} weight="fill" className="shrink-0 text-green" aria-hidden />
                  <span className="truncate">{settings.data.cafe_name}</span>
                </span>
                <a
                  href={mapsLink(settings.data)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-1 font-semibold text-green underline-offset-4 hover:underline sm:min-h-8"
                >
                  Petunjuk arah
                  <ArrowUpRightIcon size={15} weight="bold" aria-hidden />
                </a>
              </figcaption>
            </figure>
          ) : null}
        </section>

        {isAdmin ? null : (
          <section
            id="ulasan"
            className="mt-16 grid scroll-mt-24 gap-x-16 gap-y-8 border-t border-line pt-14 lg:mt-20 lg:grid-cols-[1fr_1.4fr] lg:pt-16"
          >
            <div>
              <h2 className="text-3xl text-ink">Beri penilaian</h2>
              <p className="mt-3 max-w-sm leading-relaxed text-body">
                Dibaca pengelola untuk memperbaiki menu dan pelayanan. Tidak ditampilkan di situs.
              </p>
            </div>
            <div>
              {sent ? (
                <div role="status" className="rounded-card border border-line bg-white p-5 sm:p-7">
                  <p className="font-display text-2xl font-extrabold">Ulasanmu sudah masuk</p>
                  <p className="mt-1.5 text-body">Terima kasih sudah menulis.</p>
                  <Button variant="secondary" className="mt-5" onClick={() => setSent(false)}>
                    Tulis ulasan lain
                  </Button>
                </div>
              ) : (
                <form
                  onSubmit={(event) => void sendFeedback(event)}
                  className="grid gap-5"
                  noValidate
                >
                  <StarRating
                    legend="Rating"
                    value={rating}
                    onChange={(value) => {
                      setRating(value);
                      setError(null);
                    }}
                  />
                  <Input
                    label="Nama"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    hint="Boleh nama panggilan, boleh dikosongkan."
                  />
                  <Textarea
                    label="Catatan"
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    hint="Soal menu, pelayanan, atau suasana kafe."
                  />
                  <FormError>{error}</FormError>
                  <Button type="submit" busy={sending} className="justify-self-start">
                    Kirim ulasan
                  </Button>
                </form>
              )}
            </div>
          </section>
        )}
      </div>

      <section
        aria-labelledby="judul-tim"
        className="wrap border-t border-line pt-10 pb-20 lg:pb-28"
      >
        <h2 id="judul-tim" className="text-2xl text-ink">
          Tim pengembang
        </h2>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-body">
          Situs ini dikembangkan sebagai proyek capstone program Asah 2026 oleh Dicoding, bersama
          pengelola Bilik Kucing.
        </p>
        <ul className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {team.map((member) => (
            <li
              key={member.name}
              className="flex items-center gap-4 rounded-card border border-line bg-white p-4 sm:p-5"
            >
              {member.photo ? (
                <img
                  src={member.photo}
                  alt=""
                  width={56}
                  height={56}
                  loading="lazy"
                  className="size-14 shrink-0 rounded-full object-cover"
                />
              ) : (
                <span
                  aria-hidden
                  className="grid size-14 shrink-0 place-items-center rounded-full bg-mint font-display text-lg font-extrabold text-green"
                >
                  {initials(member.name)}
                </span>
              )}
              <div className="min-w-0">
                <p className="leading-snug font-semibold text-ink">{member.name}</p>
                <p className="mt-0.5 text-sm text-mute">{member.role}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
