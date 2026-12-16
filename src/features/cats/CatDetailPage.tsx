import { useEffect, useState } from 'react';
import {
  BookOpenTextIcon,
  FirstAidKitIcon,
  HouseLineIcon,
  ScissorsIcon,
  SyringeIcon,
} from '@phosphor-icons/react';
import type { Icon } from '@phosphor-icons/react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useCat, useCats } from '@/features/cats/useCats';
import { CatCard } from '@/features/cats/CatCard';
import { ScoreMeter } from '@/features/cats/ScoreMeter';
import { BackLink } from '@/components/ui/BackLink';
import { ButtonAnchor, ButtonLink } from '@/components/ui/Button';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { StatusTag } from '@/components/ui/StatusTag';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { catPhotoThumb, fadeIn, onPhotoError, primaryPhoto, sizedPhoto } from '@/lib/catPhoto';
import { usia, waLink } from '@/lib/format';
import { usePageMeta } from '@/lib/usePageMeta';
import { useJsonLd } from '@/lib/useJsonLd';
import { breadcrumbSchema } from '@/lib/structuredData';
import { cn } from '@/lib/cn';
import { catKeyFromParam, catPath } from '@/lib/catPath';

export function CatDetailPage() {
  const { catId } = useParams();
  const cat = useCat(catId ? catKeyFromParam(catId) : undefined);
  const location = useLocation();
  const navigate = useNavigate();

  // URL lama (UUID) atau nama yang sudah berganti diganti ke alamat terbaru tanpa menambah riwayat.
  const canonicalPath = cat.data && !cat.isPlaceholderData ? catPath(cat.data) : null;
  useEffect(() => {
    if (canonicalPath && location.pathname !== canonicalPath) {
      navigate(
        { pathname: canonicalPath, search: location.search, hash: location.hash },
        { replace: true },
      );
    }
  }, [canonicalPath, location.pathname, location.search, location.hash, navigate]);
  const [photoIndex, setPhotoIndex] = useState(0);
  const { data: settings } = useSiteSettings();
  const others = useCats({ status: 'Tersedia', per_page: 4, sort: 'terbaru' });

  usePageMeta(
    cat.data
      ? cat.data.status === 'Tersedia'
        ? `${cat.data.name}, kucing ${cat.data.gender.toLowerCase()} siap adopsi di Depok | Bilik Kucing`
        : `${cat.data.name}, kucing di Bilik Kucing Depok`
      : 'Profil kucing, Bilik Kucing',
    cat.data
      ? `${cat.data.name}, ${cat.data.gender.toLowerCase()} ${cat.data.age_display}, status ${cat.data.status.toLowerCase()} di Bilik Kucing, kafe kucing di Kukusan, Beji, Depok. Baca cerita dan kondisi kesehatannya.`
      : undefined,
    { image: cat.data ? (primaryPhoto(cat.data) ?? null) : null, index: !cat.isError },
  );
  useJsonLd(
    'remah',
    cat.data
      ? breadcrumbSchema([
          { name: 'Beranda', path: '/' },
          { name: 'Kucing', path: '/kucing' },
          { name: cat.data.name, path: catPath(cat.data) },
        ])
      : null,
  );

  if (cat.isPending) {
    return (
      <div className="wrap min-h-dvh py-12">
        <LoadingState label="Memuat profil kucing" rows={4} />
      </div>
    );
  }

  if (cat.isError) {
    return (
      <div className="wrap py-14">
        <ErrorState
          headingLevel="h1"
          title="Profil kucing tidak ditemukan"
          description="Kucing ini mungkin sudah dihapus atau alamatnya salah ketik."
          onRetry={() => void cat.refetch()}
          error={cat.error}
        />
        <div className="mt-5 text-center">
          <BackLink to="/kucing">Galeri kucing</BackLink>
        </div>
      </div>
    );
  }

  const data = cat.data;
  const photo = data.photos[photoIndex]?.photo_url ?? data.photos[0]?.photo_url;
  const adoptable = data.status === 'Tersedia';
  const copy = {
    Tersedia: {
      title: `Mau adopsi ${data.name}?`,
      text: 'Kirim pengajuan dari sini. Pengelola membacanya, lalu menghubungimu lewat WhatsApp.',
    },
    'Dalam proses': {
      title: `${data.name} sedang dalam proses adopsi`,
      text: 'Sudah ada yang mengajukan dan sedang diproses pengelola. Lihat kucing lain yang masih mencari rumah.',
    },
    Diadopsi: {
      title: `${data.name} sudah punya rumah`,
      text: 'Masih ada kucing lain yang mencari rumah.',
    },
    'Hanya di Kafe': {
      title: `${data.name} tinggal di kafe`,
      text: 'Tidak dibuka untuk adopsi, tapi bisa kamu temui saat datang.',
    },
  }[data.status];
  const rest = others.data?.items.filter((item) => item.id !== data.id).slice(0, 3) ?? [];

  type Fact = { label: string; value: string; Icon: Icon; done?: boolean };
  const facts = [
    data.is_vaccinated != null
      ? {
          label: 'Vaksin',
          value: data.is_vaccinated ? 'Sudah' : 'Belum',
          Icon: SyringeIcon,
          done: data.is_vaccinated,
        }
      : null,
    data.is_sterilized != null
      ? {
          label: 'Steril',
          value: data.is_sterilized ? 'Sudah' : 'Belum',
          Icon: ScissorsIcon,
          done: data.is_sterilized,
        }
      : null,
    {
      label: 'Asal',
      value: data.shelter?.name ?? data.shelter_name ?? 'Bilik Kucing',
      Icon: HouseLineIcon,
    },
  ].filter((fact): fact is Fact => fact !== null);

  return (
    <div className="wrap pt-6 pb-20 sm:pt-8 lg:pb-28">
      <BackLink to="/kucing">Galeri kucing</BackLink>

      <div className="mt-4 grid gap-x-14 gap-y-8 md:grid-cols-2 lg:grid-cols-[1.05fr_1fr]">
        <div className="self-start md:sticky md:top-24">
          <div className="aspect-square overflow-hidden rounded-photo bg-track lg:aspect-5/6">
            {photo ? (
              <img
                key={photo}
                src={sizedPhoto(photo, 1100)}
                alt={`Foto ${data.name}`}
                onError={onPhotoError}
                onLoad={fadeIn.onLoad}
                fetchPriority="high"
                style={{ viewTransitionName: `kucing-${data.id}` }}
                className={cn(fadeIn.className, 'size-full object-cover')}
              />
            ) : (
              <span className="grid size-full place-items-center text-mute">
                Foto belum tersedia
              </span>
            )}
          </div>
          {data.photos.length > 1 ? (
            <div className="mt-3 flex flex-wrap gap-2.5">
              {data.photos.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPhotoIndex(index)}
                  aria-label={`Foto ${index + 1} dari ${data.photos.length}`}
                  aria-pressed={index === photoIndex}
                  className={cn(
                    'size-18 overflow-hidden rounded-photo border-2 transition-[border-color,opacity]',
                    index === photoIndex
                      ? 'border-green'
                      : 'border-transparent opacity-75 hover:opacity-100',
                  )}
                >
                  <img
                    src={sizedPhoto(catPhotoThumb(item.photo_url), 160)}
                    alt=""
                    onError={onPhotoError}
                    loading="lazy"
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="lg:pt-4">
          <StatusTag status={data.status} />
          <h1 className="mt-4 text-5xl leading-none text-ink sm:text-6xl lg:text-7xl">
            {data.name}
          </h1>
          <p className="mt-4 text-lg text-body">
            {data.gender},{' '}
            {usia(data.age_months)
              ? `${data.age_category} ${usia(data.age_months)}`
              : data.age_display}
          </p>
          {data.personality_tags.length > 0 ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {data.personality_tags.map((tag) => (
                <li key={tag} className="rounded-photo bg-track px-2.5 py-1 text-sm text-body">
                  {tag}
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
            <ScoreMeter label="Ramah" score={data.sociability_score} />
            {data.energy_level ? (
              <p className="flex items-center gap-2.5 text-[13px] text-mute">
                <span>Energi</span>
                <span className="font-semibold text-body">{data.energy_level}</span>
              </p>
            ) : (
              <ScoreMeter label="Energi" score={data.energy_score} />
            )}
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-line py-5 text-[15px] sm:grid-cols-[auto_auto_1fr] sm:gap-x-10">
            {facts.map((fact) => (
              <div
                key={fact.label}
                className="relative min-h-10 pl-13 last:col-span-2 sm:last:col-span-1"
              >
                <dt className="text-mute">
                  <span
                    aria-hidden
                    className={cn(
                      'absolute top-0 left-0 grid size-10 place-items-center rounded-full',
                      fact.done === false ? 'bg-cream text-body' : 'bg-mint text-green',
                    )}
                  >
                    <fact.Icon size={20} />
                  </span>
                  {fact.label}
                </dt>
                <dd className="mt-0.5 font-semibold">{fact.value}</dd>
              </div>
            ))}
          </dl>

          {data.story ? (
            <section className="mt-7">
              <h2 className="flex items-center gap-2.5 text-2xl text-ink">
                <BookOpenTextIcon size={24} className="text-green" aria-hidden />
                Cerita {data.name}
              </h2>
              <p className="mt-2.5 leading-[1.75] text-body">{data.story}</p>
            </section>
          ) : null}
          {data.health_notes ? (
            <section className="mt-6">
              <h2 className="flex items-center gap-2.5 text-2xl text-ink">
                <FirstAidKitIcon size={24} className="text-green" aria-hidden />
                Kesehatan
              </h2>
              <p className="mt-2.5 leading-[1.75] text-body">{data.health_notes}</p>
            </section>
          ) : null}

          <div className="mt-8 rounded-card bg-green p-5 text-mint sm:p-7">
            <h2 className="text-2xl text-cream">{copy.title}</h2>
            <p className="mt-2 leading-relaxed">{copy.text}</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              {adoptable ? (
                <ButtonLink to={`/adopsi/${data.id}`} variant="light">
                  Ajukan adopsi
                </ButtonLink>
              ) : data.status === 'Diadopsi' || data.status === 'Dalam proses' ? (
                <ButtonLink to="/kucing?status=Tersedia" variant="light">
                  Lihat yang bisa diadopsi
                </ButtonLink>
              ) : (
                <ButtonLink to="/reservasi" variant="light">
                  Reservasi meja
                </ButtonLink>
              )}
              {settings ? (
                <ButtonAnchor
                  href={waLink(
                    settings.whatsapp_number,
                    `Halo Bilik Kucing, saya mau tanya soal ${data.name}.`,
                  )}
                  variant="ghost"
                  className="text-white"
                >
                  Tanya lewat WhatsApp
                </ButtonAnchor>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {rest.length > 0 ? (
        <section className="mt-20 lg:mt-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-3xl text-ink sm:text-4xl">Yang juga mencari rumah</h2>
            <Link
              to="/kucing?status=Tersedia"
              className="inline-flex min-h-11 items-center font-semibold text-green underline underline-offset-4"
            >
              Lihat semua
            </Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((item) => (
              <CatCard key={item.id} cat={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
