import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useIsAdmin } from '@/features/auth/useIsAdmin';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  ChatsCircleIcon,
  ClockIcon,
  EyeSlashIcon,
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
import { cn } from '@/lib/cn';
import { mapsEmbedUrl, mapsLink, waLink } from '@/lib/format';
import { usePageMeta } from '@/lib/usePageMeta';
import pageMeta from '@/seo/pages.json';
import { adoptionSteps } from '@/lib/adoptionSteps';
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

  const flowRef = useReveal<HTMLDivElement>();
  const contactRef = useReveal<HTMLDivElement>();
  const shelters = useQuery({ queryKey: ['shelters'], queryFn: () => api.shelters.list() });
  const activeShelters = (shelters.data ?? []).filter((row) => row.is_active);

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
            <ul className="mt-5 grid max-w-lg gap-5">
              {activeShelters.map((row) => (
                <li key={row.id} className="flex gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-mint text-green">
                    <HouseLineIcon size={20} aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-lg font-semibold text-ink">{row.name}</h3>
                    <p className="mt-1 leading-[1.75] text-body">{row.story}</p>
                    <Link
                      to={`/kucing?shelter=${row.id}`}
                      className="group mt-1 inline-flex min-h-11 items-center gap-1.5 font-semibold text-green underline underline-offset-4"
                    >
                      Kucing dari {row.name}
                      <ArrowRightIcon
                        size={16}
                        weight="bold"
                        aria-hidden
                        className="transition-transform group-hover:translate-x-0.5"
                      />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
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

      <section id="alur" className="wrap scroll-mt-20 pt-20 lg:pt-28">
        <div
          ref={flowRef}
          className="reveal grid gap-x-16 gap-y-8 rounded-card bg-primary p-5 sm:p-10 lg:grid-cols-[1fr_1.5fr] lg:p-14"
        >
          <div className="flex flex-col items-start">
            <h2 className="text-3xl leading-[1.1] text-ink sm:text-4xl">Alur adopsi</h2>
            <p className="mt-3 max-w-sm leading-relaxed text-body">
              Pengajuan dibaca orang, tidak disetujui otomatis.
            </p>
            {isAdmin ? null : (
              <ButtonLink to="/kuis" variant="light" className="mt-6">
                Mulai screening
              </ButtonLink>
            )}
            <img
              src="/illustrations/loki.webp"
              alt=""
              loading="lazy"
              className="mt-auto hidden w-44 pt-8 lg:block"
            />
          </div>
          <ol>
            {adoptionSteps.map((step, index) => (
              <li
                key={step.judul}
                className="grid grid-cols-[2.75rem_1fr] gap-x-4 border-t border-ink/15 py-4 first:border-0 first:pt-0 last:pb-0"
              >
                <span className="grid size-11 place-items-center rounded-full bg-white/75 text-green">
                  <step.Icon size={22} aria-hidden />
                </span>
                <div>
                  <h3 className="text-xl text-ink">
                    <span className="mr-2 font-sans text-sm font-semibold tracking-normal text-body tabular-nums">
                      {index + 1}.
                    </span>
                    {step.judul}
                  </h3>
                  <p className="mt-1 leading-relaxed text-body">{step.isi}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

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
                      <span className="font-semibold tabular-nums">{htm.priceLabel}</span>
                    ) : null}
                    {htm.promos.length > 0 ? (
                      <ul
                        className={cn(
                          'space-y-1.5 text-sm text-body',
                          htm.priceLabel ? 'mt-1.5' : undefined,
                        )}
                      >
                        {htm.promos.map((promo, index) => {
                          const detail = [
                            promo.includes.length > 0 ? promo.includes.join(' + ') : null,
                            promo.savingsLabel,
                            promo.note,
                          ]
                            .filter(Boolean)
                            .join(' · ');
                          return (
                            <li key={`${promo.title}-${index}`} className="tabular-nums">
                              <span className="font-medium text-ink">{promo.title}</span>
                              {promo.priceLabel ? `: ${promo.priceLabel}` : ''}
                              {promo.normalPriceLabel ? (
                                <span className="ml-1.5 text-xs text-mute line-through">
                                  {promo.normalPriceLabel}
                                </span>
                              ) : null}
                              {detail ? (
                                <span className="block text-xs text-mute">{detail}</span>
                              ) : null}
                            </li>
                          );
                        })}
                      </ul>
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
                <div
                  role="status"
                  className="rounded-card border border-line bg-white p-5 sm:p-7"
                >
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
