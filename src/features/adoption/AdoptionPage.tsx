import { useState } from 'react';
import { HourglassMediumIcon } from '@phosphor-icons/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCat } from '@/features/cats/useCats';
import { useAuth } from '@/features/auth/AuthContext';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { api } from '@/lib/api';
import { useScreening } from '@/features/quiz/useScreening';
import { BackLink } from '@/components/ui/BackLink';
import { Button, ButtonAnchor, ButtonLink } from '@/components/ui/Button';
import { Checkbox, FormError, Input, Select, Textarea } from '@/components/ui/Field';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { StatusTag } from '@/components/ui/StatusTag';
import { onPhotoError, primaryPhoto, sizedPhoto } from '@/lib/catPhoto';
import { localDate, nomorLokal, parseDateOnly, waLink } from '@/lib/format';
import { openingRules } from '@/lib/openingHours';
import { useNoIndex } from '@/lib/usePageMeta';
import { ApiError } from '@/types/api';
import { errorCode, withReportCode } from '@/lib/api/errorCodes';
import { ACTIVE_TICKET } from '@/types/domain';
import type { AdoptionApplication, ApplicationStatus } from '@/types/domain';
import { SuccessCheck } from '@/components/ui/SuccessCheck';
import { OCCUPATIONS, OTHER, reasonOptions } from './options';
import { catPath } from '@/lib/catPath';

const today = localDate(new Date());
const HARI = ['minggu', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'];
const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const schema = z
  .object({
    applicant_name: z.string().min(2, 'Nama minimal 2 karakter.'),
    whatsapp_number: z
      .string()
      .min(9, 'Nomor WhatsApp terlalu pendek.')
      .regex(/^[0-9+\s-]+$/, 'Isi angka saja, boleh pakai tanda plus.'),
    city_or_address: z.string().min(3, 'Sebutkan kota atau alamat singkat.'),
    occupation: z.string().min(1, 'Pilih pekerjaan atau kegiatan utama.'),
    occupation_other: z.string().max(100, 'Maksimal 100 karakter.'),
    financial_readiness: z.enum(['Ya', 'Tidak'], { message: 'Pilih salah satu.' }),
    existing_cats_sterilized: z.enum(['Sudah', 'Belum', 'Tidak punya'], {
      message: 'Pilih salah satu.',
    }),
    adoption_reason: z.string().min(1, 'Pilih alasan yang paling dekat.'),
    adoption_reason_other: z.string().max(500, 'Maksimal 500 karakter.'),
    readiness_level: z.enum(['Sangat siap', 'Jangka dekat', 'Masih jauh', 'Tidak Siap'], {
      message: 'Pilih salah satu.',
    }),
    proposed_interview_date: z
      .string()
      .min(1, 'Pilih tanggal wawancara.')
      .refine((value) => value >= today, 'Tanggal tidak boleh sudah lewat.'),
    proposed_interview_time: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Pakai format 24 jam, misalnya 13:00.'),
    is_commitment_agreed: z.literal(true, { message: 'Persetujuan perlu dicentang.' }),
  })
  // Zod melewati refine kalau ada field lain yang salah. `when` memaksanya tetap
  // jalan, jadi semua pesan error muncul sekaligus dalam satu kali kirim.
  .refine((values) => values.occupation !== OTHER || values.occupation_other.trim().length >= 2, {
    path: ['occupation_other'],
    message: 'Tulis pekerjaan atau kegiatan utamamu.',
    when: () => true,
  })
  .refine(
    (values) =>
      values.adoption_reason !== OTHER || values.adoption_reason_other.trim().length >= 10,
    { path: ['adoption_reason_other'], message: 'Tulis minimal satu kalimat.', when: () => true },
  );

type FormValues = z.infer<typeof schema>;

/** Tiket dengan status ini sudah selesai, jadi kucing yang sama boleh diajukan lagi. */
const CLOSED: ApplicationStatus[] = ['Ditolak', 'Dibatalkan', 'Dikembalikan'];

export function AdoptionPage() {
  useNoIndex();
  const { catId } = useParams();
  const cat = useCat(catId);
  const { user, loading } = useAuth();
  const settings = useSiteSettings();
  const [created, setCreated] = useState<AdoptionApplication | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  // cuking-be memeriksa status kucing sebelum tiket ganda, jadi pemohon yang
  // mengajukan dua kali mendapat pesan yang salah. Tiket aktif dicek di sini dulu.
  const mine = useQuery({
    queryKey: ['applications', 'mine'],
    queryFn: () => api.applications.mine(),
    enabled: Boolean(user),
  });
  const existing = mine.data?.find((row) => row.cat_id === catId && !CLOSED.includes(row.status));
  // cuking-be hanya mengizinkan satu pengajuan aktif per akun (MAX_ACTIVE_ADOPTION_TICKETS).
  const otherActive = mine.data?.find(
    (row) => row.cat_id !== catId && ACTIVE_TICKET.includes(row.status),
  );
  const screening = useScreening();
  const recommendation = screening.data?.result.recommendations.find(
    (item) => item.cat.id === catId,
  );

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      applicant_name: user?.full_name ?? '',
      whatsapp_number: user?.whatsapp_number ?? '',
      city_or_address: user?.city_or_address ?? '',
      occupation: '',
      occupation_other: '',
      financial_readiness: 'Ya',
      existing_cats_sterilized: 'Tidak punya',
      adoption_reason: '',
      adoption_reason_other: '',
      readiness_level: 'Sangat siap',
      proposed_interview_date: '',
      // 13.00 masuk jam buka untuk jadwal 10.00 maupun 12.00. Nilai awal di luar jam buka
      // membuat pemohon mengusulkan jadwal yang pasti ditolak pengelola.
      proposed_interview_time: '13:00',
      is_commitment_agreed: false as unknown as true,
    },
  });

  const hours = openingRules(settings.data?.opening_hours);
  const closedName = hours.closedDay >= 0 ? HARI[hours.closedDay] : null;
  // Diperiksa saat tanggal dipilih, tidak menunggu tombol kirim.
  const pickedDate = watch('proposed_interview_date');
  const pickedTime = watch('proposed_interview_time');
  const dayWarning =
    pickedDate && parseDateOnly(pickedDate).getDay() === hours.closedDay
      ? `Kafe tutup setiap ${closedName}. Pilih hari lain.`
      : undefined;
  const pickedHour = Number((pickedTime ?? '').slice(0, 2));
  const timeWarning =
    pickedTime && (pickedHour < hours.openHour || pickedHour >= hours.closeHour)
      ? `Pilih jam ${hours.openHour}.00 sampai ${hours.closeHour - 1}.59.`
      : undefined;

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    // Wawancara berlangsung di kafe, jadi jadwalnya harus di hari dan jam buka.
    const day = parseDateOnly(values.proposed_interview_date).getDay();
    if (day === hours.closedDay) {
      setError('proposed_interview_date', {
        message: `Kafe tutup setiap ${closedName}. Pilih hari lain.`,
      });
      return;
    }
    const hour = Number(values.proposed_interview_time.slice(0, 2));
    if (hour < hours.openHour || hour >= hours.closeHour) {
      setError('proposed_interview_time', {
        message: `Pilih jam ${hours.openHour}.00 sampai ${hours.closeHour - 1}.59.`,
      });
      return;
    }
    try {
      const result = await api.applications.create({
        cat_id: recommendation ? undefined : (catId as string),
        recommendation_id: recommendation?.id,
        applicant_name: values.applicant_name,
        whatsapp_number: values.whatsapp_number,
        city_or_address: values.city_or_address,
        occupation:
          values.occupation === OTHER ? values.occupation_other.trim() : values.occupation,
        financial_readiness: values.financial_readiness,
        existing_cats_sterilized: values.existing_cats_sterilized,
        adoption_reason:
          values.adoption_reason === OTHER
            ? values.adoption_reason_other.trim()
            : values.adoption_reason,
        readiness_level: values.readiness_level,
        proposed_interview_date: values.proposed_interview_date,
        proposed_interview_time: values.proposed_interview_time,
        is_commitment_agreed: values.is_commitment_agreed,
      });
      setCreated(result);
      void queryClient.invalidateQueries({ queryKey: ['applications'] });
    } catch (error) {
      const code = errorCode(error);
      if (code === 'DUPLICATE_TICKET') {
        setServerError(
          'Kamu sudah punya pengajuan aktif untuk kucing ini. Pantau statusnya di halaman akun.',
        );
      } else if (code === 'ACTIVE_TICKET_LIMIT') {
        setServerError(
          'Kamu masih punya pengajuan aktif untuk kucing lain. Satu akun hanya bisa punya satu pengajuan aktif; tunggu keputusannya atau batalkan dulu di halaman akun.',
        );
      } else if (
        code === 'CAT_NOT_AVAILABLE' ||
        (error instanceof ApiError && error.status === 409)
      ) {
        setServerError(
          'Kucing ini sedang tidak bisa diajukan. Mungkin sudah ada pengajuan lain yang diproses.',
        );
      } else if (code === 'SCREENING_OUTDATED') {
        setServerError(
          'Hasil screening-mu sudah berganti. Buka hasil terbaru, lalu ajukan dari sana.',
        );
      } else {
        setServerError(
          withReportCode('Pengajuan gagal dikirim. Periksa koneksi lalu coba lagi.', error),
        );
      }
    }
  };

  const formOptions = useQuery({
    queryKey: ['adoption-form-options'],
    queryFn: () => api.applications.formOptions(),
    staleTime: Infinity,
  });
  // Daftar lokal dipakai selama memuat atau kalau server gagal menjawab.
  const occupations: readonly string[] = formOptions.data?.occupations ?? OCCUPATIONS;
  const reasons = reasonOptions(formOptions.data?.adoption_reasons);
  const occupation = watch('occupation');
  const reason = watch('adoption_reason');

  if (loading || cat.isPending || (user && mine.isPending)) {
    return (
      <div className="wrap min-h-dvh py-12">
        <LoadingState label="Memuat data kucing" />
      </div>
    );
  }

  // Dicek sebelum login dan sebelum tiket lain, supaya kucing yang memang tidak dibuka
  // untuk adopsi tidak meminta login atau dijanjikan "bisa diajukan setelah pengajuan lain selesai".
  const data = cat.data;
  if (data && data.status !== 'Tersedia' && !existing && !created) {
    const closed =
      data.status === 'Hanya di Kafe'
        ? {
            title: `${data.name} tidak dibuka untuk adopsi`,
            text: `${data.name} penghuni tetap Bilik Kucing. Kamu tetap bisa menemuinya saat datang ke kafe.`,
          }
        : data.status === 'Diadopsi'
          ? {
              title: `${data.name} sudah diadopsi`,
              text: `${data.name} sudah pulang ke rumah barunya. Masih ada kucing lain yang menunggu.`,
            }
          : {
              title: `${data.name} sedang dalam proses adopsi`,
              text: `Ada pengajuan lain untuk ${data.name} yang sedang diproses pengelola. Kalau pengajuan itu batal, statusnya kembali Tersedia.`,
            };
    return (
      <div className="wrap pt-12 pb-24 sm:pt-20 lg:pb-32">
        <div className="mx-auto max-w-xl animate-rise">
          <h1 className="text-4xl leading-[1.08] text-ink sm:text-5xl">{closed.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-body">{closed.text}</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/kucing?status=Tersedia" size="lg">
              Lihat yang bisa diadopsi
            </ButtonLink>
            <ButtonLink to={catPath(data)} variant="secondary" size="lg">
              Profil {data.name}
            </ButtonLink>
          </div>
        </div>
      </div>
    );
  }

  // Tiket adopsi disimpan pada akun di cuking-be, jadi pengajuan butuh login.
  if (!user) {
    return (
      <div className="wrap py-14">
        <div className="mx-auto max-w-xl rounded-card border border-line bg-white p-6 shadow-raised sm:p-8">
          <h1 className="text-3xl leading-tight text-ink">
            Masuk dulu untuk mengajukan adopsi{cat.data ? ` ${cat.data.name}` : ''}
          </h1>
          <p className="mt-3 leading-relaxed text-body">
            Pengajuan disimpan di akunmu supaya statusnya bisa kamu pantau dan pengelola bisa
            menghubungimu lewat WhatsApp.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to={`/masuk?lanjut=/adopsi/${catId ?? ''}`} size="lg">
              Masuk
            </ButtonLink>
            <ButtonLink to={`/daftar?lanjut=/adopsi/${catId ?? ''}`} variant="secondary" size="lg">
              Buat akun
            </ButtonLink>
          </div>
        </div>
      </div>
    );
  }

  if (cat.isError) {
    return (
      <div className="wrap py-14">
        <ErrorState
          title="Kucing tidak ditemukan"
          description="Buka galeri kucing lagi, lalu pilih dari sana."
          onRetry={() => void cat.refetch()}
          error={cat.error}
        />
      </div>
    );
  }

  // Memuat dan galat sudah ditangani di atas, jadi data pasti ada di sini.
  if (!data) return null;
  const photo = primaryPhoto(data);

  if (otherActive && !existing && !created) {
    return (
      <div className="wrap pt-12 pb-24 sm:pt-20 lg:pb-32">
        <div className="mx-auto max-w-xl animate-rise">
          <span className="grid size-14 place-items-center rounded-full bg-cream text-green">
            <HourglassMediumIcon size={30} aria-hidden />
          </span>
          <h1 className="mt-5 text-4xl leading-[1.08] text-ink sm:text-5xl">
            Pengajuan {otherActive.cat_name} masih berjalan
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-body">
            Satu akun hanya bisa punya satu pengajuan aktif. Kamu bisa mengajukan {data.name}{' '}
            setelah pengajuan {otherActive.cat_name} selesai, atau setelah kamu membatalkannya di
            halaman akun.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/akun?tab=pengajuan" size="lg">
              Pantau pengajuan
            </ButtonLink>
            <ButtonLink to={catPath(data)} variant="secondary" size="lg">
              Profil {data.name}
            </ButtonLink>
          </div>
        </div>
      </div>
    );
  }

  if (existing && !created) {
    return (
      <div className="wrap pt-12 pb-24 sm:pt-20 lg:pb-32">
        <div className="mx-auto max-w-xl animate-rise">
          <span className="grid size-14 place-items-center rounded-full bg-cream text-green">
            <HourglassMediumIcon size={30} aria-hidden />
          </span>
          <h1 className="mt-5 text-4xl leading-[1.08] text-ink sm:text-5xl">
            Kamu sudah mengajukan {data.name}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-body">
            Pengajuanmu masih diproses pengelola, jadi belum perlu mengirim lagi. Statusnya bisa
            kamu pantau di halaman akun.
          </p>
          <div className="mt-7 flex items-center gap-4 rounded-card border border-line bg-white p-4 shadow-raised">
            {photo ? (
              <img
                src={sizedPhoto(photo, 320)}
                alt=""
                onError={onPhotoError}
                className="size-16 rounded-photo object-cover"
              />
            ) : null}
            <div className="min-w-0 flex-1">
              <p className="font-display text-2xl font-extrabold">{data.name}</p>
              {existing.ticket_code ? (
                <p className="text-sm text-mute">{existing.ticket_code}</p>
              ) : null}
            </div>
            <StatusTag status={existing.status} />
          </div>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/akun?tab=pengajuan" size="lg">
              Pantau pengajuan
            </ButtonLink>
            <ButtonLink to="/kucing" variant="secondary" size="lg">
              Lihat kucing lain
            </ButtonLink>
          </div>
        </div>
      </div>
    );
  }

  if (created) {
    return (
      <div className="wrap pt-12 pb-24 sm:pt-20 lg:pb-32">
        <div className="mx-auto max-w-xl">
          <SuccessCheck />
          <h1 className="mt-5 text-4xl leading-[1.08] text-ink sm:text-5xl">Pengajuan terkirim</h1>
          <p className="mt-4 text-lg leading-relaxed text-body">
            Pengelola akan membaca ceritamu, lalu menghubungi {nomorLokal(created.whatsapp_number)}{' '}
            lewat WhatsApp. Ini belum keputusan adopsi.
          </p>
          <div className="mt-7 flex items-center gap-4 rounded-card border border-line bg-white p-4 shadow-raised">
            {photo ? (
              <img
                src={sizedPhoto(photo, 320)}
                alt=""
                onError={onPhotoError}
                className="size-16 rounded-photo object-cover"
              />
            ) : null}
            <p className="flex-1 font-display text-2xl font-extrabold">{data.name}</p>
            <StatusTag status={created.status} />
          </div>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/akun?tab=pengajuan" size="lg">
              Pantau pengajuan
            </ButtonLink>
            {created.whatsapp_confirmation_url || settings.data ? (
              <ButtonAnchor
                // Tautan dari cuking-be sudah berisi kode tiket dan ringkasan form, dan
                // menuju nomor WhatsApp adopsi. Tautan buatan sendiri hanya cadangan.
                href={
                  created.whatsapp_confirmation_url ??
                  waLink(
                    settings.data?.adoption_whatsapp_number || settings.data?.whatsapp_number || '',
                    `Halo Bilik Kucing, saya baru mengajukan adopsi ${data.name} lewat website${
                      created.ticket_code ? ` (kode ${created.ticket_code})` : ''
                    }.`,
                  )
                }
                variant="secondary"
                size="lg"
              >
                Kabari pengelola
              </ButtonAnchor>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap pt-6 pb-20 sm:pt-8 lg:pb-28">
      <BackLink to={catPath(data)}>Profil {data.name}</BackLink>

      <div className="mt-4 grid gap-x-14 gap-y-8 lg:grid-cols-[1fr_22rem]">
        <div>
          <h1 className="text-4xl leading-[1.08] text-ink sm:text-5xl">
            Ajukan adopsi {data.name}
          </h1>
          <p className="mt-4 max-w-xl leading-relaxed text-body sm:text-lg">
            Ceritakan tempat tinggal dan rutinitasmu apa adanya. Tidak ada pembayaran di tahap ini.
          </p>

          <p className="mt-6 rounded-control border border-line bg-white px-4 py-3.5 text-[15px] leading-relaxed text-body">
            {recommendation ? (
              'Hasil screening kamu ikut terkirim bersama pengajuan ini.'
            ) : (
              <>
                Kamu belum mengisi screening untuk kucing ini. Boleh lanjut, tapi jawabannya
                membantu pengelola.{' '}
                <Link to="/kuis" className="font-semibold text-green underline underline-offset-4">
                  Isi screening dulu
                </Link>
              </>
            )}
          </p>

          <form
            onSubmit={(event) => void handleSubmit(onSubmit)(event)}
            className="mt-8 grid gap-x-4 gap-y-6 sm:grid-cols-2"
            noValidate
          >
            <Input
              label="Nama lengkap"
              required
              autoComplete="name"
              error={errors.applicant_name?.message}
              {...register('applicant_name')}
            />
            <Input
              label="Nomor WhatsApp"
              required
              inputMode="tel"
              autoComplete="tel"
              hint="Pengelola menghubungi ke nomor ini."
              error={errors.whatsapp_number?.message}
              {...register('whatsapp_number')}
            />
            <Input
              label="Kota atau alamat"
              required
              autoComplete="address-level2"
              error={errors.city_or_address?.message}
              {...register('city_or_address')}
            />
            <Select
              label="Pekerjaan atau kegiatan utama"
              required
              error={errors.occupation?.message}
              {...register('occupation')}
            >
              <option value="">Pilih salah satu</option>
              {occupations.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
              <option value={OTHER}>Lainnya</option>
            </Select>
            {occupation === OTHER ? (
              <Input
                label="Tulis pekerjaanmu"
                required
                error={errors.occupation_other?.message}
                {...register('occupation_other')}
              />
            ) : null}
            <Select
              label="Siap menanggung biaya makan dan perawatan?"
              required
              error={errors.financial_readiness?.message}
              {...register('financial_readiness')}
            >
              <option value="Ya">Ya, siap</option>
              <option value="Tidak">Belum siap</option>
            </Select>
            <Select
              label="Kucing yang sudah ada, sudah steril?"
              required
              error={errors.existing_cats_sterilized?.message}
              {...register('existing_cats_sterilized')}
            >
              <option value="Tidak punya">Belum punya kucing</option>
              <option value="Sudah">Sudah steril</option>
              <option value="Belum">Belum steril</option>
            </Select>
            <Select
              className="sm:col-span-2"
              label="Kenapa ingin mengadopsi kucing ini?"
              required
              hint="Jawab apa adanya. Ini bahan wawancara, bukan ujian."
              error={errors.adoption_reason?.message}
              {...register('adoption_reason')}
            >
              <option value="">Pilih yang paling dekat</option>
              {reasons.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
              <option value={OTHER}>Alasan lain</option>
            </Select>
            {reason === OTHER ? (
              <Textarea
                className="sm:col-span-2"
                label="Ceritakan alasanmu"
                required
                rows={4}
                error={errors.adoption_reason_other?.message}
                {...register('adoption_reason_other')}
              />
            ) : null}
            <Select
              label="Seberapa siap sekarang?"
              required
              error={errors.readiness_level?.message}
              {...register('readiness_level')}
            >
              <option value="Sangat siap">Sangat siap</option>
              <option value="Jangka dekat">Dalam waktu dekat</option>
              <option value="Masih jauh">Masih jauh</option>
              <option value="Tidak Siap">Belum siap</option>
            </Select>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Tanggal wawancara"
                type="date"
                required
                min={today}
                hint={closedName ? `Wawancara di kafe. ${cap(closedName)} tutup.` : undefined}
                error={errors.proposed_interview_date?.message ?? dayWarning}
                {...register('proposed_interview_date')}
              />
              <Input
                label="Jam"
                type="time"
                required
                min={`${String(hours.openHour).padStart(2, '0')}:00`}
                max={`${String(hours.closeHour - 1).padStart(2, '0')}:59`}
                hint={`Kafe buka ${hours.openHour}.00 sampai ${hours.closeHour}.00.`}
                error={errors.proposed_interview_time?.message ?? timeWarning}
                {...register('proposed_interview_time')}
              />
            </div>
            <div className="sm:col-span-2">
              <Checkbox
                label="Saya siap diwawancara dan mengikuti aturan adopsi Bilik Kucing."
                description="Nama, nomor WhatsApp, dan alamat hanya dibaca pengelola."
                error={errors.is_commitment_agreed?.message}
                {...register('is_commitment_agreed')}
              />
            </div>
            <div className="flex flex-col gap-4 sm:col-span-2 sm:items-start">
              <FormError>{serverError}</FormError>
              <Button type="submit" size="lg" busy={isSubmitting}>
                Kirim pengajuan
              </Button>
            </div>
          </form>
        </div>

        <aside className="order-first self-start overflow-hidden rounded-card border border-line bg-white max-lg:flex lg:sticky lg:top-24 lg:order-none lg:shadow-raised">
          {photo ? (
            <img
              src={sizedPhoto(photo, 720)}
              alt={`Foto ${data.name}`}
              onError={onPhotoError}
              className="w-28 object-cover sm:w-40 lg:aspect-square lg:w-full"
            />
          ) : null}
          <div className="p-5">
            <p className="font-display text-3xl font-extrabold tracking-tight">{data.name}</p>
            <p className="mt-1 text-[15px] text-body">
              {data.gender}, {data.age_display}
            </p>
            {data.personality_tags.length > 0 ? (
              <p className="mt-1 text-[15px] text-body">{data.personality_tags.join(', ')}</p>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}
