import { useState } from 'react';
import { CheckCircleIcon } from '@phosphor-icons/react';
import { Link, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCat } from '@/features/cats/useCats';
import { useAuth } from '@/features/auth/AuthContext';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { api } from '@/lib/api';
import { quizStore } from '@/features/quiz/quizStore';
import { BackLink } from '@/components/ui/BackLink';
import { Button, ButtonAnchor, ButtonLink } from '@/components/ui/Button';
import { Checkbox, FormError, Input, Select, Textarea } from '@/components/ui/Field';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { StatusTag } from '@/components/ui/StatusTag';
import { primaryPhoto } from '@/lib/catPhoto';
import { nomorLokal, usia, waLink } from '@/lib/format';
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

  if (cat.isPending) {
    return (
      <div className="wrap min-h-dvh py-12">
        <LoadingState label="Memuat data kucing" />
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
        />
      </div>
    );
  }

  const data = cat.data;
  const photo = primaryPhoto(data);

  if (created) {
    return (
      <div className="wrap pt-12 pb-24 sm:pt-20 lg:pb-32">
        <div className="mx-auto max-w-xl">
          <CheckCircleIcon size={44} className="text-green" aria-hidden />
          <h1 className="mt-5 text-4xl leading-[1.08] text-ink sm:text-5xl">Pengajuan terkirim</h1>
          <p className="mt-4 text-lg leading-relaxed text-body">
            Pengelola akan membaca ceritamu, lalu menghubungi {nomorLokal(created.whatsapp_number)}{' '}
            lewat WhatsApp. Ini belum keputusan adopsi.
          </p>
          <div className="mt-7 flex items-center gap-4 rounded-card border border-line bg-white p-4 shadow-raised">
            {photo ? (
              <img src={photo} alt="" className="size-16 rounded-photo object-cover" />
            ) : null}
            <p className="flex-1 font-display text-2xl font-extrabold">{data.name}</p>
            <StatusTag status={created.status} />
          </div>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/akun?tab=pengajuan" size="lg">
              Pantau pengajuan
            </ButtonLink>
            {settings.data ? (
              <ButtonAnchor
                href={waLink(
                  settings.data.whatsapp_number,
                  `Halo Bilik Kucing, saya baru mengajukan adopsi ${data.name} lewat website.`,
                )}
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
      <BackLink to={`/kucing/${data.id}`}>Profil {data.name}</BackLink>

      <div className="mt-4 grid gap-x-14 gap-y-8 lg:grid-cols-[1fr_22rem]">
        <div>
          <h1 className="text-4xl leading-[1.08] text-ink sm:text-5xl">
            Ajukan adopsi {data.name}
          </h1>
          <p className="mt-4 max-w-xl leading-relaxed text-body sm:text-lg">
            Ceritakan tempat tinggal dan rutinitasmu apa adanya. Tidak ada pembayaran di tahap ini.
          </p>

          <p className="mt-6 rounded-control border border-line bg-white px-4 py-3.5 text-[15px] leading-relaxed text-body">
            {quiz?.result ? (
              'Hasil screening kamu ikut terkirim bersama pengajuan ini.'
            ) : (
              <>
                Kamu belum mengisi screening. Boleh lanjut, tapi jawabannya membantu pengelola.{' '}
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
              className="sm:col-span-2"
              label="Rutinitas harian dan pengalamanmu"
              required
              rows={5}
              hint="Sebut siapa yang jaga kalau kamu pergi, dan rencana steril kalau masih kitten."
              error={errors.question_4_answer?.message}
              {...register('question_4_answer')}
            />
            <div className="sm:col-span-2">
              <Checkbox
                label="Saya setuju data ini dipakai untuk meninjau pengajuan."
                description="Nama, nomor WhatsApp, dan alamat hanya dibaca pengelola."
                error={errors.is_consent_agreed?.message}
                {...register('is_consent_agreed')}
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
              src={photo}
              alt={`Foto ${data.name}`}
              className="w-28 object-cover sm:w-40 lg:aspect-square lg:w-full"
            />
          ) : null}
          <div className="p-5">
            <p className="font-display text-3xl font-extrabold tracking-tight">{data.name}</p>
            <p className="mt-1 text-[15px] text-body">
              {data.gender}, {data.age_category} {usia(data.age_months)}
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
