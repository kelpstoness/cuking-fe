import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArmchairIcon,
  CaretDownIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CatIcon,
  CheckCircleIcon,
  CheckIcon,
  CircleIcon,
  EnvelopeSimpleIcon,
  MinusIcon,
  PlusIcon,
  UserIcon,
  WhatsappLogoIcon,
} from '@phosphor-icons/react';
import { api } from '@/lib/api';
import { errorCode } from '@/lib/api/errorCodes';
import { useAuth } from '@/features/auth/AuthContext';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { Button } from '@/components/ui/Button';
import { FormError, Input, Textarea } from '@/components/ui/Field';
import { PageHead } from '@/components/ui/PageHead';
import { hariTanggal, localDate } from '@/lib/format';
import { parseCatAreaHtm } from '@/lib/catAreaHtm';
import { openingRules } from '@/lib/openingHours';
import { SENT_KEY } from '@/features/reservation/sentKey';
import { usePageMeta } from '@/lib/usePageMeta';
import pageMeta from '@/seo/pages.json';
import { cn } from '@/lib/cn';

const DAYS_AHEAD = 14;
const MAX_GUESTS = 30;

const areas = [
  { value: 'Catroom Area', note: 'Satu ruang dengan para kucing', Icon: CatIcon },
  { value: 'Indoor', note: 'Area kafe dengan meja biasa', Icon: ArmchairIcon },
];

// Batas panjang mengikuti createReservationSchema di cuking-be.
const schema = z.object({
  customer_name: z.string().trim().min(2, 'Nama minimal 2 karakter.').max(100),
  whatsapp_number: z
    .string()
    .trim()
    .min(8, 'Nomor WhatsApp terlalu pendek.')
    .max(30)
    .regex(/^[0-9+\s-]+$/, 'Isi angka saja, boleh pakai tanda plus.'),
  customer_email: z.union([z.literal(''), z.email('Format email belum benar.')]),
  special_requests: z.string().trim().max(500, 'Maksimal 500 karakter.'),
});

type FormValues = z.infer<typeof schema>;

function Step({
  number,
  title,
  done = false,
  children,
}: {
  number: number;
  title: string;
  done?: boolean;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="flex items-center gap-3 text-2xl text-ink">
        <span
          className={cn(
            'grid size-8 shrink-0 place-items-center rounded-full border-[1.5px] font-sans text-sm font-semibold tracking-normal transition-colors',
            done ? 'border-green bg-primary text-ink' : 'border-ink',
          )}
        >
          {done ? (
            <CheckIcon key="done" size={16} weight="bold" className="animate-pop" aria-hidden />
          ) : (
            number
          )}
        </span>
        {title}
        {done ? <span className="sr-only">, sudah diisi</span> : null}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

const choice = (selected: boolean) =>
  cn(
    'rounded-control border transition-colors',
    selected ? 'border-green bg-primary text-ink' : 'border-field bg-white text-ink hover:bg-track',
    'disabled:border-transparent disabled:bg-track disabled:text-mute disabled:line-through',
  );

/** Empat belas hari tidak muat di layar sempit: tepi memudar dan panah menandakan bisa digeser. */
function DateStrip({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: true });

  const update = () => {
    const node = ref.current;
    if (!node) return;
    setEdges({
      start: node.scrollLeft > 4,
      end: node.scrollLeft + node.clientWidth < node.scrollWidth - 4,
    });
  };

  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const scrollBy = (direction: 1 | -1) =>
    ref.current?.scrollBy({ left: direction * ref.current.clientWidth * 0.8, behavior: 'smooth' });

  const arrow =
    'absolute top-[calc(50%-0.375rem)] z-10 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-white text-ink shadow-raised transition-opacity hover:bg-track md:grid';
  const fade = 'pointer-events-none absolute inset-y-0 transition-opacity duration-200';

  return (
    <div className="relative">
      <div
        ref={ref}
        role="group"
        aria-label="Tanggal"
        onScroll={update}
        // scroll-px menyamakan titik snap dengan padding, jadi tanggal pertama tidak tergeser
        // 20 px dan tidak memicu bayangan kiri. Scrollbar disembunyikan: panah dan bayangan
        // tepi sudah menunjukkan bahwa daftar bisa digeser.
        className="-mx-5 flex snap-x scroll-px-5 gap-2.5 overflow-x-auto px-5 pt-1 pb-3 [scrollbar-width:none] md:mx-0 md:scroll-px-0 md:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      <div
        aria-hidden
        className={cn(
          fade,
          'left-0 w-12 bg-linear-to-r from-bone max-md:-left-5',
          edges.start ? 'opacity-100' : 'opacity-0',
        )}
      />
      <div
        aria-hidden
        className={cn(
          fade,
          'right-0 w-16 bg-linear-to-l from-bone max-md:-right-5',
          edges.end ? 'opacity-100' : 'opacity-0',
        )}
      />
      {/* Panah hanya untuk tetikus. Pengguna keyboard berpindah tanggal dengan Tab. */}
      <button
        type="button"
        aria-hidden
        tabIndex={-1}
        onClick={() => scrollBy(-1)}
        className={cn(arrow, '-left-4', !edges.start && 'pointer-events-none opacity-0')}
      >
        <CaretLeftIcon size={18} weight="bold" />
      </button>
      <button
        type="button"
        aria-hidden
        tabIndex={-1}
        onClick={() => scrollBy(1)}
        className={cn(arrow, '-right-4', !edges.end && 'pointer-events-none opacity-0')}
      >
        <CaretRightIcon size={18} weight="bold" />
      </button>
    </div>
  );
}

export function ReservationPage() {
  usePageMeta(pageMeta['/reservasi'].title, pageMeta['/reservasi'].description);

  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { data: settings } = useSiteSettings();
  const htm = parseCatAreaHtm(settings);
  const catRules = settings?.cat_area_rules ?? [];
  const catMaxGuests = settings?.cat_area_max_guests ?? null;
  const { openHour, closeHour, closedDay } = openingRules(settings?.opening_hours);

  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [guests, setGuests] = useState(2);
  const [area, setArea] = useState(areas[0].value);
  const [error, setError] = useState<string | null>(null);
  const activeMaxGuests =
    area === 'Catroom Area' && catMaxGuests ? Math.min(MAX_GUESTS, catMaxGuests) : MAX_GUESTS;

  useEffect(() => {
    if (guests > activeMaxGuests) setGuests(activeMaxGuests);
  }, [guests, activeMaxGuests]);

  const days = useMemo(
    () =>
      Array.from({ length: DAYS_AHEAD }, (_, offset) => {
        const day = new Date();
        day.setDate(day.getDate() + offset);
        return day;
      }),
    [],
  );

  const now = new Date();
  const times = Array.from({ length: closeHour - openHour }, (_, index) => openHour + index);
  const passed = (hour: number) => date === localDate(now) && hour <= now.getHours();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      customer_name: '',
      whatsapp_number: '',
      customer_email: '',
      special_requests: '',
    },
  });

  // Sesi dimuat setelah halaman tampil, jadi data akun menyusul ke formulir.
  useEffect(() => {
    if (loading || !user) return;
    reset({
      customer_name: user.full_name,
      whatsapp_number: user.whatsapp_number ?? '',
      customer_email: user.email,
      special_requests: '',
    });
  }, [loading, user, reset]);

  const missingSchedule = () => {
    const missing = !date || !time;
    setError(missing ? 'Pilih tanggal dan jam dulu.' : null);
    return missing;
  };

  const onSubmit = async (values: FormValues) => {
    if (missingSchedule()) return;
    try {
      const reservation = await api.reservations.create({
        customer_name: values.customer_name,
        whatsapp_number: values.whatsapp_number,
        customer_email: values.customer_email || undefined,
        special_requests: values.special_requests || undefined,
        reservation_date: date,
        reservation_time: time,
        guest_count: guests,
        table_area: area,
      });
      // Disalin ke sessionStorage dan URL: tab HP yang dimuat ulang setelah membuka WhatsApp
      // bisa kehilangan state navigasi.
      sessionStorage.setItem(SENT_KEY, JSON.stringify(reservation));
      navigate(`/reservasi/terkirim?kode=${encodeURIComponent(reservation.reservation_code)}`, {
        state: reservation,
        replace: true,
      });
    } catch (cause) {
      if (errorCode(cause) === 'CAT_AREA_MAX_GUESTS_EXCEEDED') {
        setError(
          `Maksimal tamu untuk Catroom Area adalah ${catMaxGuests ?? activeMaxGuests} orang.`,
        );
      } else {
        setError('Reservasi gagal dikirim. Cek koneksimu, lalu coba lagi.');
      }
    }
  };

  const summary = [
    ['Jam', time ? time.replace(':', '.') : 'Belum dipilih'],
    ['Tamu', `${guests} orang`],
    ['Area', area],
  ];

  return (
    <div className="wrap pt-10 pb-20 sm:pt-14 lg:pb-28">
      <PageHead
        title="Reservasi meja"
        description={settings ? `Buka ${settings.opening_hours}.` : undefined}
      />

      <form
        onSubmit={(event) => void handleSubmit(onSubmit, missingSchedule)(event)}
        className="mt-10 grid grid-cols-[minmax(0,1fr)] items-start gap-x-14 gap-y-28 lg:grid-cols-[minmax(0,1fr)_24rem]"
        noValidate
      >
        <div className="grid grid-cols-[minmax(0,1fr)] gap-11">
          <Step number={1} title="Tanggal dan jam" done={Boolean(date && time)}>
            <DateStrip>
              {days.map((day) => {
                const value = localDate(day);
                const closed = day.getDay() === closedDay;
                return (
                  <button
                    key={value}
                    type="button"
                    disabled={closed}
                    aria-pressed={date === value}
                    aria-label={`${hariTanggal(value)}${closed ? ', tutup' : ''}`}
                    onClick={() => {
                      setDate(value);
                      if (value === localDate(now) && Number(time.slice(0, 2)) <= now.getHours()) {
                        setTime('');
                      }
                    }}
                    className={cn(
                      choice(date === value),
                      'w-17 shrink-0 snap-start py-2.5 text-center',
                    )}
                  >
                    <span className="block text-[13px] font-medium">
                      {day.toLocaleDateString('id-ID', { weekday: 'short' })}
                    </span>
                    <span className="block font-display text-2xl leading-tight font-extrabold tabular-nums">
                      {day.getDate()}
                    </span>
                  </button>
                );
              })}
            </DateStrip>
            <div
              role="group"
              aria-label="Jam"
              className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))]"
            >
              {times.map((hour) => {
                const value = `${String(hour).padStart(2, '0')}:00`;
                return (
                  <button
                    key={value}
                    type="button"
                    disabled={passed(hour)}
                    aria-pressed={time === value}
                    onClick={() => setTime(value)}
                    className={cn(choice(time === value), 'min-h-11 font-medium tabular-nums')}
                  >
                    {value.replace(':', '.')}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-sm text-mute">
              Yang dicoret sedang tutup atau jamnya sudah lewat. Ketersediaan meja dicek admin
              setelah kamu kirim.
            </p>
          </Step>

          <Step number={2} title="Jumlah tamu" done>
            <div className="inline-flex overflow-hidden rounded-control border border-field bg-white">
              <button
                type="button"
                aria-label="Kurangi tamu"
                disabled={guests <= 1}
                onClick={() => setGuests((prev) => prev - 1)}
                className="grid size-12 place-items-center hover:bg-track disabled:text-field"
              >
                <MinusIcon size={18} />
              </button>
              <output
                aria-live="polite"
                className="grid w-28 place-items-center border-x border-line font-semibold tabular-nums"
              >
                <span key={guests} className="animate-fade">
                  {guests} orang
                </span>
              </output>
              <button
                type="button"
                aria-label="Tambah tamu"
                disabled={guests >= activeMaxGuests}
                onClick={() => setGuests((prev) => prev + 1)}
                className="grid size-12 place-items-center hover:bg-track disabled:text-field"
              >
                <PlusIcon size={18} />
              </button>
            </div>
            <p className="mt-3 text-sm text-mute">
              {area === 'Catroom Area' && catMaxGuests
                ? `Maksimal ${activeMaxGuests} orang per reservasi di Catroom Area.`
                : `Maksimal ${MAX_GUESTS} orang per reservasi.`}
            </p>
          </Step>

          <Step number={3} title="Area duduk" done>
            <div role="group" aria-label="Area duduk" className="grid gap-3 sm:grid-cols-2">
              {areas.map((item) => {
                const selected = area === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setArea(item.value)}
                    className={cn(
                      'flex items-center gap-3 rounded-card border bg-white px-4 py-3.5 text-left transition-colors',
                      selected ? 'border-green ring-1 ring-green' : 'border-field hover:bg-track',
                    )}
                  >
                    <span
                      className={cn(
                        'grid size-10 shrink-0 place-items-center rounded-full transition-colors',
                        selected ? 'bg-mint text-green' : 'bg-track text-body',
                      )}
                    >
                      <item.Icon size={22} aria-hidden />
                    </span>
                    <span className="flex-1">
                      <span className="block font-semibold">{item.value}</span>
                      <span className="block text-[13px] text-mute">{item.note}</span>
                      {item.value === 'Catroom Area' && (htm?.priceLabel || catMaxGuests) ? (
                        <span className="mt-1 block text-[13px] font-semibold text-green tabular-nums">
                          {[
                            htm?.priceLabel ? `HTM ${htm.priceLabel}` : null,
                            catMaxGuests ? `Maks. ${catMaxGuests} orang` : null,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                      ) : null}
                    </span>
                    {selected ? (
                      <CheckCircleIcon size={24} className="text-green" aria-hidden />
                    ) : (
                      <CircleIcon size={24} className="text-field" aria-hidden />
                    )}
                  </button>
                );
              })}
            </div>
            {area === 'Catroom Area' && htm ? (
              htm.promos.length > 0 ? (
                <div className="mt-3 rounded-control border border-line bg-white px-4 py-3 text-sm text-body">
                  <p className="font-semibold text-ink">
                    HTM Catroom Area{htm.priceLabel ? `: ${htm.priceLabel}` : ''}
                  </p>
                  <details open={htm.promos.length <= 2} className="group mt-1">
                    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-green [&::-webkit-details-marker]:hidden sm:min-h-9">
                      Tersedia {htm.promos.length} paket hemat
                      <CaretDownIcon
                        size={16}
                        weight="bold"
                        aria-hidden
                        className="shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
                      />
                    </summary>
                    <ul className="mt-1.5 space-y-1.5">
                      {htm.promos.map((promo, index) => {
                        const extra = [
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
                            {extra ? (
                              <span className="block text-xs text-mute">{extra}</span>
                            ) : null}
                          </li>
                        );
                      })}
                    </ul>
                    <Link
                      to="/menu#htm"
                      className="mt-2 inline-flex min-h-11 items-center font-semibold text-green underline underline-offset-4 hover:decoration-2 sm:min-h-8"
                    >
                      Lihat detail paket di Menu
                    </Link>
                  </details>
                  <p className="mt-1.5 text-mute">
                    {htm.note ? `${htm.note} ` : ''}Dibayar langsung di kasir.
                  </p>
                </div>
              ) : (
                <p className="mt-3 text-sm leading-relaxed text-body">
                  {htm.note
                    ? `HTM Catroom Area: ${htm.summary}. Dibayar langsung di kasir.`
                    : `HTM Catroom Area ${htm.priceLabel}, dibayar langsung di kasir.`}
                </p>
              )
            ) : null}
            {area === 'Catroom Area' && catRules.length > 0 ? (
              <details className="group mt-3 rounded-control border border-line bg-white px-4 py-3 text-sm text-body">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 font-semibold text-ink sm:min-h-9 [&::-webkit-details-marker]:hidden">
                  Aturan masuk Catroom ({catRules.length} poin)
                  <CaretDownIcon
                    size={16}
                    weight="bold"
                    aria-hidden
                    className="shrink-0 text-green transition-transform group-open:rotate-180 motion-reduce:transition-none"
                  />
                </summary>
                <ol className="mt-2 space-y-2 border-t border-line pt-2.5">
                  {catRules.map((rule, index) => (
                    <li
                      key={`${rule.title}-${index}`}
                      className="grid grid-cols-[1.5rem_1fr] items-baseline gap-x-1.5"
                    >
                      <span className="font-semibold text-green tabular-nums">{index + 1}.</span>
                      <div>
                        <span className="font-medium text-ink">{rule.title}</span>
                        {rule.description ? (
                          <span className="block text-xs leading-relaxed text-mute">
                            {rule.description}
                          </span>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ol>
                <Link
                  to="/tentang#aturan-catroom"
                  className="mt-2 inline-flex min-h-11 items-center font-semibold text-green underline underline-offset-4 hover:decoration-2 sm:min-h-8"
                >
                  Baca lengkap di Tentang
                </Link>
              </details>
            ) : null}
          </Step>

          <Step number={4} title="Data pemesan">
            <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
              <Input
                label="Nama lengkap"
                required
                icon={<UserIcon size={18} />}
                autoComplete="name"
                error={errors.customer_name?.message}
                {...register('customer_name')}
              />
              <Input
                label="Nomor WhatsApp"
                required
                icon={<WhatsappLogoIcon size={18} />}
                placeholder="08xx atau +62"
                inputMode="tel"
                autoComplete="tel"
                hint="Admin menghubungi ke nomor ini kalau jadwalnya berubah."
                error={errors.whatsapp_number?.message}
                {...register('whatsapp_number')}
              />
              <Input
                label="Email (opsional)"
                type="email"
                icon={<EnvelopeSimpleIcon size={18} />}
                autoComplete="email"
                error={errors.customer_email?.message}
                {...register('customer_email')}
              />
              <Textarea
                className="sm:col-span-2"
                label="Catatan untuk kafe (opsional)"
                rows={3}
                hint="Misalnya datang bersama anak kecil, atau ingin bertemu kucing tertentu."
                error={errors.special_requests?.message}
                {...register('special_requests')}
              />
            </div>
          </Step>
        </div>

        <aside className="relative rounded-card border border-line bg-white p-5 shadow-raised sm:p-6 lg:sticky lg:top-44 lg:mt-20">
          <img
            src="/illustrations/merry.webp"
            alt=""
            className="absolute right-5 bottom-full w-32 translate-y-[6%]"
          />
          <h2 className="text-2xl leading-tight text-ink sm:text-[1.75rem]">
            {date ? hariTanggal(date) : 'Pilih tanggal dulu'}
          </h2>
          <dl className="mt-4 text-[15px]">
            {summary.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-t border-line py-3">
                <dt className="text-mute">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-sm leading-relaxed text-body">
            Setelah terkirim kamu dapat kode reservasi, lalu konfirmasi ke admin lewat WhatsApp.
          </p>
          <div className="mt-4 grid gap-3">
            <FormError>
              {error ?? (Object.keys(errors).length > 0 ? 'Cek lagi data pemesan.' : null)}
            </FormError>
            <Button type="submit" size="lg" busy={isSubmitting}>
              Kirim reservasi
            </Button>
            <p className="text-[13px] text-mute">
              Datamu dipakai sesuai{' '}
              <Link
                to="/kebijakan-privasi"
                className="font-semibold text-green underline underline-offset-4"
              >
                Kebijakan Privasi
              </Link>
              .
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
