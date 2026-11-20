import { Link, useParams } from 'react-router-dom';
import { useCat, useCats } from '@/features/cats/useCats';
import { CatCard } from '@/features/cats/CatCard';
import { ButtonLink } from '@/components/ui/Button';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { CatStatusPill, TagPill } from '@/components/ui/StatusPill';
import { ArrowLeftIcon, CheckIcon, WhatsAppIcon } from '@/components/ui/icons';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { waLink } from '@/lib/format';
import { mascotFor } from '@/lib/mascots';

export function CatDetailPage() {
  const { catId } = useParams();
  const cat = useCat(catId);
  const settings = useSiteSettings();
  const others = useCats({ status: 'Tersedia', per_page: 3, sort: 'terbaru' });

  if (cat.isPending) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <LoadingState label="Memuat profil kucing" rows={4} />
      </div>
    );
  }

  if (cat.isError || !cat.data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <ErrorState
          title="Profil kucing tidak ditemukan"
          description="Kucing ini mungkin sudah dihapus atau alamatnya salah. Kembali ke daftar kucing untuk melihat yang lain."
          onRetry={() => void cat.refetch()}
        />
        <div className="mt-6 text-center">
          <ButtonLink to="/kucing" variant="outline">
            Kembali ke daftar kucing
          </ButtonLink>
        </div>
      </div>
    );
  }

  const data = cat.data;
  const photo = data.photos.find((item) => item.is_primary)?.photo_url ?? '/media/cats/tuna.webp';
  const adoptable = data.status === 'Tersedia';

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link to="/kucing" className="inline-flex items-center gap-2 text-sm font-semibold text-brown hover:underline">
        <ArrowLeftIcon size={16} /> Semua kucing
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
        <div>
          <div className="relative">
            <div className="arch-frame aspect-square w-full bg-tosca-soft sm:aspect-4/5">
              <img src={photo} alt={`Foto ${data.name}`} className="size-full object-cover" />
            </div>
            <span className="absolute bottom-3 right-3 grid size-14 place-items-center rounded-full bg-cream/95 ring-1 ring-brown/10 sm:size-16">
              <img src={mascotFor(data.id)} alt="" aria-hidden="true" className="max-h-[62%] w-auto" />
            </span>
          </div>
          {data.photos.length > 1 ? (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {data.photos.map((item) => (
                <img
                  key={item.id}
                  src={item.photo_url}
                  alt={`Foto tambahan ${data.name}`}
                  className="aspect-square rounded-[10px] object-cover"
                />
              ))}
            </div>
          ) : null}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-5xl text-brown sm:text-6xl">{data.name}</h1>
            <CatStatusPill status={data.status} />
          </div>

          <p className="mt-2 text-brown-muted">
            {data.gender} · {data.age_display}
            {data.shelter ? ` · ${data.shelter.name}` : ''}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {data.personality_tags.map((tag) => (
              <TagPill key={tag}>{tag}</TagPill>
            ))}
          </div>

          {!adoptable ? (
            <p className="mt-5 rounded-[var(--radius-field)] border border-brown/20 bg-sand px-4 py-3 text-sm text-brown">
              {data.status === 'Diadopsi'
                ? `${data.name} udah punya rumah.`
                : `${data.name} tinggal di kafe dan nggak dibuka buat adopsi.`}{' '}
              <Link to="/kucing?status=Tersedia" className="font-semibold underline underline-offset-4">
                Lihat yang bisa diadopsi
              </Link>
            </p>
          ) : null}

          <dl className="mt-7 grid grid-cols-2 gap-4 border-y border-brown/15 py-5 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-brown-muted">Vaksin</dt>
              <dd className="mt-0.5 flex items-center gap-1.5 font-semibold text-brown">
                {data.is_vaccinated ? <CheckIcon size={16} /> : null}
                {data.is_vaccinated ? 'Sudah' : 'Belum'}
              </dd>
            </div>
            <div>
              <dt className="text-brown-muted">Steril</dt>
              <dd className="mt-0.5 flex items-center gap-1.5 font-semibold text-brown">
                {data.is_sterilized ? <CheckIcon size={16} /> : null}
                {data.is_sterilized ? 'Sudah' : 'Belum'}
              </dd>
            </div>
            <div>
              <dt className="text-brown-muted">Energi</dt>
              <dd className="mt-0.5 font-semibold text-brown">{data.energy_score} dari 5</dd>
            </div>
          </dl>

          <section className="mt-7">
            <h2 className="text-2xl text-brown">Ceritanya</h2>
            <p className="mt-2 text-[0.95rem] leading-relaxed text-brown">{data.story}</p>
          </section>

          {data.health_notes ? (
            <section className="mt-6">
              <h2 className="text-2xl text-brown">Kesehatannya</h2>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-brown">{data.health_notes}</p>
            </section>
          ) : null}

          <div className="mt-8 flex flex-wrap gap-3">
            {adoptable ? <ButtonLink to={`/adopsi/${data.id}`}>Ajukan adopsi {data.name}</ButtonLink> : null}
            {settings.data ? (
              <a
                href={waLink(
                  settings.data.whatsapp_number,
                  `Halo Bilik Kucing, saya mau tanya soal ${data.name}.`,
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] border border-brown/25 px-4 text-sm font-semibold text-brown hover:bg-paper"
              >
                <WhatsAppIcon size={18} /> Tanya soal {data.name}
              </a>
            ) : null}
          </div>
        </div>
      </div>

      {others.data && others.data.items.length > 0 ? (
        <section className="mt-16">
          <h2 className="text-3xl text-brown sm:text-4xl">Yang lain</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {others.data.items
              .filter((item) => item.id !== data.id)
              .slice(0, 3)
              .map((item) => (
                <CatCard key={item.id} cat={item} />
              ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
