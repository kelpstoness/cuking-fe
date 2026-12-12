import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCat } from '@/features/cats/useCats';
import { useAuth } from '@/features/auth/AuthContext';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { api } from '@/lib/api';
import { quizStore } from '@/features/quiz/quizStore';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Checkbox, Input, Select, Textarea } from '@/components/ui/Field';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { CheckIcon, WhatsAppIcon } from '@/components/ui/icons';
import { waLink } from '@/lib/format';
import { useNoIndex } from '@/lib/usePageMeta';
import type { AdoptionApplication } from '@/types/domain';

const schema = z.object({
  applicant_name: z.string().min(2, 'Nama minimal 2 karakter.'),
  whatsapp_number: z
    .string()
    .min(9, 'Nomor WhatsApp terlalu pendek.')
    .regex(/^[0-9+\s-]+$/, 'Isi angka saja, boleh pakai tanda plus.'),
  city_or_address: z.string().min(3, 'Sebutkan kota atau alamat singkat.'),
  question_3_answer: z.string().min(1, 'Pilih salah satu.'),
  question_4_answer: z.string().min(10, 'Tulis minimal satu kalimat.'),
  is_consent_agreed: z.literal(true, { message: 'Persetujuan penggunaan data perlu dicentang.' }),
});

type FormValues = z.infer<typeof schema>;

const housingOptions = [
  'Rumah sendiri, ada halaman',
  'Rumah sendiri tanpa halaman',
  'Rumah bersama keluarga',
  'Kos atau apartemen, sudah izin pemilik',
];

export function AdoptionPage() {
  useNoIndex();
  const { catId } = useParams();
  const cat = useCat(catId);
  const { user } = useAuth();
  const settings = useSiteSettings();
  const [created, setCreated] = useState<AdoptionApplication | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const quiz = quizStore.read();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      applicant_name: user?.full_name ?? '',
      whatsapp_number: user?.whatsapp_number ?? '',
      city_or_address: user?.city_or_address ?? '',
      question_3_answer: '',
      question_4_answer: '',
      is_consent_agreed: false as unknown as true,
    },
  });

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    try {
      const result = await api.applications.create({
        cat_id: catId as string,
        applicant_name: values.applicant_name,
        whatsapp_number: values.whatsapp_number,
        city_or_address: values.city_or_address,
        question_3_answer: values.question_3_answer,
        question_4_answer: values.question_4_answer,
        is_consent_agreed: values.is_consent_agreed,
        preference_id: quiz?.result?.preference_id ?? null,
      });
      setCreated(result);
    } catch {
      setServerError('Pengajuan gagal dikirim. Periksa koneksi lalu coba lagi.');
    }
  };

  if (!user) {
    return (
      <div className="wrap py-16">
        <div className="mx-auto max-w-xl text-center">
          <h1 className="text-4xl text-ink">Masuk dulu sebelum mengajukan</h1>
          <p className="mt-3 text-ink-muted">
            Pengajuan adopsi membutuhkan akun supaya pengelola bisa menghubungimu dan kamu bisa
            memantau statusnya.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <ButtonLink to={`/masuk?lanjut=/adopsi/${catId}`}>Masuk</ButtonLink>
            <ButtonLink to={`/daftar?lanjut=/adopsi/${catId}`} variant="link">
              Buat akun
            </ButtonLink>
          </div>
        </div>
      </div>
    );
  }

  if (cat.isPending) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <LoadingState label="Memuat data kucing" rows={3} />
      </div>
    );
  }

  if (cat.isError || !cat.data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <ErrorState
          title="Kucing tidak ditemukan"
          description="Data kucing gagal dimuat. Buka lagi daftar kucing lalu pilih dari sana."
          onRetry={() => void cat.refetch()}
        />
      </div>
    );
  }

  const data = cat.data;

  if (created) {
    return (
      <div className="wrap py-14 sm:py-20">
        <div className="mx-auto max-w-2xl rounded-[var(--radius-card)] border border-ink/12 bg-paper p-6 text-center sm:p-10">
          <div className="mx-auto grid size-14 place-items-center rounded-full bg-tosca text-ink">
            <CheckIcon size={26} />
          </div>
          <h1 className="display-xl mt-5 text-ink">Pengajuan sudah masuk</h1>
          <p className="mt-3 text-ink-muted">
            Pengajuan untuk {data.name} diterima dengan status <strong>{created.status}</strong>.
            Pengelola akan menghubungi {created.whatsapp_number} dalam beberapa hari kerja.
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            Ini belum keputusan adopsi. Pengelola akan mengobrol dulu sebelum melanjutkan.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {settings.data ? (
              <a
                href={waLink(
                  settings.data.whatsapp_number,
                  `Halo Bilik Kucing, saya baru mengajukan adopsi ${data.name} lewat website.`,
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] bg-ink px-4 text-sm font-semibold text-cream"
              >
                <WhatsAppIcon size={18} /> Kabari pengelola
              </a>
            ) : null}
            <ButtonLink to="/akun" variant="link">
              Cek status
            </ButtonLink>
          </div>
        </div>
      </div>
    );
  }

  const photo = data.photos.find((item) => item.is_primary)?.photo_url ?? data.photos[0]?.photo_url;

  return (
    <div className="wrap py-8 sm:py-12">
      <Link
        to={`/kucing/${data.id}`}
        className="inline-flex min-h-11 items-center text-sm font-semibold text-ink hover:underline"
      >
        Kembali ke profil {data.name}
      </Link>

      <div className="mt-5 grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-14">
        <aside className="self-start lg:sticky lg:top-24">
          <div className="photo-frame aspect-4/5 w-full bg-shell">
            {photo ? (
              <img src={photo} alt={`Foto ${data.name}`} className="size-full object-cover" />
            ) : (
              <span className="grid size-full place-items-center text-sm text-ink-muted">
                Foto {data.name} belum tersedia
              </span>
            )}
          </div>
          <h2 className="mt-4 font-display text-3xl leading-tight text-ink">{data.name}</h2>
          <p className="mt-1 text-sm text-ink-muted">
            {data.gender} · {data.age_category} {data.age_months} bulan
          </p>
          <div className="mt-5 rounded-[var(--radius-card)] border border-ink/12 bg-paper p-4 text-sm">
            <p className="font-semibold text-ink">Setelah dikirim</p>
            <ol className="mt-2 space-y-2 text-ink-muted">
              <li>1. Pengelola membaca pengajuanmu.</li>
              <li>2. Kamu dihubungi lewat WhatsApp.</li>
              <li>3. Kalau cocok, diatur janji temu di kafe.</li>
            </ol>
          </div>
        </aside>

        <div>
          <h1 className="display-xl text-ink">Ajukan adopsi {data.name}</h1>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-ink-muted">
            Isian singkat tentang kamu dan rencana tempat tinggal. Pengelola akan menghubungi lewat
            WhatsApp, biasanya dalam satu sampai tiga hari kerja.
          </p>

          {quiz?.result ? (
            <p className="mt-5 rounded-[var(--radius-field)] bg-tosca-soft px-4 py-3 text-sm text-tosca-deep">
              Hasil kuis rumahmu ikut terkirim bersama pengajuan.
            </p>
          ) : (
            <p className="mt-5 rounded-[var(--radius-field)] bg-sand px-4 py-3 text-sm text-ink">
              Belum mengisi cerita rumah? Boleh lanjut, tetapi pengajuan akan lebih lama ditinjau.{' '}
              <Link to="/kuis" className="font-semibold underline underline-offset-4">
                Cerita soal rumah dulu
              </Link>
            </p>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="mt-6 flex flex-col gap-5 rounded-[var(--radius-card)] border border-ink/12 bg-paper p-6 sm:p-8"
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
              label="Nomor WA"
              required
              inputMode="tel"
              hint="Dipakai pengelola untuk menghubungi soal pengajuan."
              autoComplete="tel"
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
              label="Nanti tinggal di mana?"
              required
              error={errors.question_3_answer?.message}
              {...register('question_3_answer')}
            >
              <option value="">Pilih salah satu</option>
              {housingOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
            <Textarea
              label="Rutinitas harian dan pengalamanmu"
              required
              hint="Sebut siapa yang jaga kalau kamu pergi, dan rencana steril kalau masih kitten."
              error={errors.question_4_answer?.message}
              {...register('question_4_answer')}
            />

            <Checkbox
              label="Saya setuju data ini dipakai untuk meninjau pengajuan."
              description="Nama, nomor WhatsApp, dan alamat hanya dibaca pengelola."
              error={errors.is_consent_agreed?.message}
              {...register('is_consent_agreed')}
            />

            {serverError ? (
              <p role="alert" className="text-sm font-semibold text-clay-deep">
                {serverError}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Mengirim pengajuan' : 'Kirim pengajuan'}
              </Button>
              <p className="text-xs text-ink-muted">Tidak ada pembayaran di tahap ini.</p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
