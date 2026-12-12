import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircleIcon, CircleIcon, MinusIcon, PlusIcon } from '@phosphor-icons/react';
import { api } from '@/lib/api';
import { useAuth } from '@/features/auth/AuthContext';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { Button } from '@/components/ui/Button';
import { FormError, Input, Textarea } from '@/components/ui/Field';
import { PageHead } from '@/components/ui/PageHead';
import { hariTanggal, localDate } from '@/lib/format';
import { openingRules } from '@/lib/openingHours';
import { usePageMeta } from '@/lib/usePageMeta';
import { cn } from '@/lib/cn';

const DAYS_AHEAD = 14;
const MAX_GUESTS = 30;

const areas = [
  { value: 'Catroom Area', note: 'Satu ruang dengan para kucing' },
  { value: 'Indoor', note: 'Area kafe dengan meja biasa' },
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

function Step({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="flex items-center gap-3 text-2xl text-ink">
        <span className="grid size-8 shrink-0 place-items-center rounded-full border-[1.5px] border-ink font-sans text-sm font-semibold tracking-normal">
          {number}
        </span>
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

const choice = (selected: boolean) =>
  cn(
    'rounded-control border transition-colors',
    selected ? 'border-green bg-green text-white' : 'border-field bg-white text-ink hover:bg-track',
    'disabled:border-transparent disabled:bg-track disabled:text-mute disabled:line-through',
  );

export function ReservationPage() {
  usePageMeta(
    'Reservasi meja, Bilik Kucing',
    'Pilih tanggal, jam, dan jumlah tamu. Kode reservasi muncul setelah formulir terkirim.',
  );

  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { data: settings } = useSiteSettings();
  const { openHour, closeHour, closedDay } = openingRules(settings?.opening_hours);

  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [guests, setGuests] = useState(2);
  const [area, setArea] = useState(areas[0].value);
  const [error, setError] = useState<string | null>(null);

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
      navigate('/reservasi/terkirim', { state: reservation, replace: true });
    } catch {
      setError('Reservasi gagal dikirim. Cek koneksimu, lalu coba lagi.');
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
          <Step number={1} title="Tanggal dan jam">
            <div
              role="group"
              aria-label="Tanggal"
              className="-mx-5 flex gap-2.5 overflow-x-auto px-5 pt-1 pb-3 md:mx-0 md:px-0"
            >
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
                    className={cn(choice(date === value), 'w-17 shrink-0 py-2.5 text-center')}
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
            </div>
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

          <Step number={2} title="Jumlah tamu">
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
                {guests} orang
              </output>
              <button
                type="button"
                aria-label="Tambah tamu"
                disabled={guests >= MAX_GUESTS}
                onClick={() => setGuests((prev) => prev + 1)}
                className="grid size-12 place-items-center hover:bg-track disabled:text-field"
              >
                <PlusIcon size={18} />
              </button>
            </div>
            <p className="mt-3 text-sm text-mute">Maksimal {MAX_GUESTS} orang per reservasi.</p>
          </Step>

          <Step number={3} title="Area duduk">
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
                      'flex items-center gap-3 rounded-card border bg-white px-4 py-3.5 text-left',
                      selected ? 'border-green ring-1 ring-green' : 'border-field hover:bg-track',
                    )}
                  >
                    <span className="flex-1">
                      <span className="block font-semibold">{item.value}</span>
                      <span className="block text-[13px] text-mute">{item.note}</span>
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
          </Step>

          <Step number={4} title="Data pemesan">
            <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
              <Input
                label="Nama lengkap"
                required
                autoComplete="name"
                error={errors.customer_name?.message}
                {...register('customer_name')}
              />
              <Input
                label="Nomor WhatsApp"
                required
                inputMode="tel"
                autoComplete="tel"
                hint="Admin menghubungi ke nomor ini kalau jadwalnya berubah."
                error={errors.whatsapp_number?.message}
                {...register('whatsapp_number')}
              />
              <Input
                label="Email (opsional)"
                type="email"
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
          </div>
        </aside>
      </form>
    </div>
  );
}
