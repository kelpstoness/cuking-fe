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
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-4xl text-brown">Masuk dulu sebelum mengajukan</h1>
        <p className="mt-3 text-brown-muted">
          Pengajuan adopsi butuh akun supaya pengelola bisa menghubungimu dan kamu bisa memantau statusnya.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <ButtonLink to={`/masuk?lanjut=/adopsi/${catId}`}>Masuk</ButtonLink>
          <ButtonLink to={`/daftar?lanjut=/adopsi/${catId}`} variant="outline">
            Buat akun
          </ButtonLink>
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
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <div className="card-flat p-6 text-center sm:p-9">
          <div className="mx-auto grid size-14 place-items-center rounded-full bg-tosca text-brown">
            <CheckIcon size={26} />
          </div>
          <h1 className="mt-4 text-4xl text-brown">Pengajuan terkirim</h1>
          <p className="mt-3 text-brown-muted">
            Pengajuan untuk {data.name} sudah masuk dengan status <strong>{created.status}</strong>. Pengelola
            akan menghubungi lewat WhatsApp di nomor {created.whatsapp_number}.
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
                className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] bg-brown px-4 text-sm font-semibold text-cream"
              >
                <WhatsAppIcon size={18} /> Kabari pengelola
              </a>
            ) : null}
            <ButtonLink to="/akun" variant="outline">
              Lihat status pengajuan
            </ButtonLink>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link to={`/kucing/${data.id}`} className="text-sm font-semibold text-brown hover:underline">
        Kembali ke profil {data.name}
      </Link>
      <h1 className="mt-3 text-4xl text-brown sm:text-5xl">Ajukan adopsi {data.name}</h1>
      <p className="mt-3 text-brown-muted">
        Empat isian, satu persetujuan. Pengelola meninjau pengajuan lewat panel admin, lalu menghubungimu di
        WhatsApp. Rata-rata jawaban satu sampai tiga hari.
      </p>

      {quiz?.result ? (
        <p className="mt-4 rounded-[var(--radius-field)] bg-tosca-soft px-4 py-3 text-sm text-tosca-deep">
          Hasil kuis kecocokanmu ikut terkirim bersama pengajuan ini.
        </p>
      ) : (
        <p className="mt-4 rounded-[var(--radius-field)] bg-sand px-4 py-3 text-sm text-brown">
          Belum isi kuis? Boleh lanjut tanpa kuis, tapi pengajuan dengan hasil kuis lebih cepat ditinjau.{' '}
          <Link to="/kuis" className="font-semibold underline underline-offset-4">
            Isi kuis dulu
          </Link>
        </p>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="card-flat mt-6 flex flex-col gap-5 p-6" noValidate>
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
          label="Kucing ini akan tinggal di mana?"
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
          label="Ceritakan rutinitas harian dan pengalaman dengan kucing"
          required
          hint="Sebutkan siapa yang merawat saat kamu pergi, dan rencana sterilisasi kalau kucingnya masih kitten."
          error={errors.question_4_answer?.message}
          {...register('question_4_answer')}
        />

        <Checkbox
          label="Saya setuju data ini dipakai untuk meninjau pengajuan adopsi."
          description="Nama, nomor WhatsApp, dan alamat hanya dipakai pengelola Bilik Kucing."
          error={errors.is_consent_agreed?.message}
          {...register('is_consent_agreed')}
        />

        {serverError ? (
          <p role="alert" className="text-sm font-semibold text-clay-deep">
            {serverError}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Mengirim pengajuan' : 'Kirim pengajuan'}
          </Button>
          <p className="text-xs text-brown-muted">Belum ada pembayaran apa pun di tahap ini.</p>
        </div>
      </form>
    </div>
  );
}
