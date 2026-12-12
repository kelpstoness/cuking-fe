import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useCat, useCats } from '@/features/cats/useCats';
import { CatCard } from '@/features/cats/CatCard';
import { ButtonLink } from '@/components/ui/Button';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { StatusLabel, TagPill } from '@/components/ui/StatusPill';
import { ChapterHead } from '@/components/ui/Editorial';
import { ArrowLeftIcon, CheckIcon, WhatsAppIcon } from '@/components/ui/icons';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { waLink } from '@/lib/format';
import { usePageMeta } from '@/lib/usePageMeta';

export function CatDetailPage() {
  const { catId } = useParams();
  const cat = useCat(catId);
  const [photoIndex, setPhotoIndex] = useState(0);
  usePageMeta(
    cat.data ? `${cat.data.name}, kucing di Bilik Kucing` : 'Profil kucing, Bilik Kucing',
    cat.data
      ? `${cat.data.name}, ${cat.data.age_display}, status ${cat.data.status.toLowerCase()} di Bilik Kucing, Kukusan, Beji, Depok.`
      : undefined,
  );
  const settings = useSiteSettings();
  const others = useCats({ status: 'Tersedia', per_page: 3, sort: 'terbaru' });

  if (cat.isPending) {
    return (
      <div className="wrap min-h-[calc(100dvh-4.5rem)] py-12">
        <LoadingState label="Memuat profil kucing" rows={4} />
      </div>
    );
  }

  if (cat.isError || !cat.data) {
    return (
      <div className="wrap py-16">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-3xl text-ink">Profil kucing tidak ditemukan</h1>
          <ErrorState
            description="Kucing ini mungkin sudah dihapus atau alamatnya salah. Kembali ke daftar kucing untuk melihat yang lain."
            onRetry={() => void cat.refetch()}
          />
          <div className="mt-6">
            <ButtonLink to="/kucing" variant="link">
              Kembali ke daftar kucing
            </ButtonLink>
          </div>
        </div>
      </div>
    );
  }

  const data = cat.data;
  const photos = data.photos.length > 0 ? data.photos : [];
  const photo = photos[photoIndex]?.photo_url ?? photos[0]?.photo_url;
  const adoptable = data.status === 'Tersedia';

  return (
    <div className="wrap py-8 sm:py-12">
      <Link
        to="/kucing"
        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink hover:underline"
      >
        <ArrowLeftIcon size={16} /> Semua kucing
      </Link>

      <header className="mt-5 border-t border-ink/20 pt-6">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <h1 className="display-name text-ink">{data.name}</h1>
          <StatusLabel status={data.status} />
        </div>
        <p className="mt-4 text-lg text-ink-muted">
          {data.gender} · {data.age_category} {data.age_months} bulan
          {data.shelter ? ` · ${data.shelter.name}` : ''}
        </p>
        {data.personality_tags.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {data.personality_tags.map((tag) => (
              <TagPill key={tag}>{tag}</TagPill>
            ))}
          </div>
        ) : null}
      </header>

      <div className="mt-10 grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] md:gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14">
        <div className="self-start lg:sticky lg:top-28">
          <div className="photo-frame aspect-4/5 w-full bg-shell">
            {photo ? (
              <img
                key={photo}
                src={photo}
                alt={`Foto ${data.name}`}
                className="size-full object-cover"
              />
            ) : (
              <span className="grid size-full place-items-center text-sm text-ink-muted">
                Foto {data.name} belum tersedia
              </span>
            )}
          </div>

          {photos.length > 1 ? (
            <div className="mt-3 flex gap-2" role="group" aria-label={`Foto ${data.name}`}>
              {photos.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPhotoIndex(index)}
                  aria-label={`Tampilkan foto ${index + 1} dari ${photos.length}`}
                  aria-pressed={index === photoIndex}
                  className={
                    index === photoIndex
                      ? 'block size-16 overflow-hidden rounded-[2px] outline-2 outline-offset-2 outline-ink sm:size-20'
                      : 'block size-16 overflow-hidden rounded-[2px] opacity-70 hover:opacity-100 sm:size-20'
                  }
                >
                  <img
                    src={item.photo_url}
                    alt=""
                    className="size-full object-cover"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          ) : null}

          <p className="mt-3 border-t border-ink/15 pt-2 text-xs text-ink-muted">
            Foto {data.name} di Bilik Kucing, Kukusan.
          </p>
        </div>

        <div>
          {!adoptable ? (
            <p className="rounded-[var(--radius-field)] border border-ink/20 bg-sand px-4 py-3 text-sm text-ink">
              {data.status === 'Diadopsi'
                ? `${data.name} sudah punya rumah.`
                : `${data.name} tinggal di kafe dan belum dibuka untuk adopsi.`}{' '}
              <Link
                to="/kucing?status=Tersedia"
                className="font-semibold underline underline-offset-4"
              >
                Lihat yang bisa diadopsi
              </Link>
            </p>
          ) : null}

          {adoptable ? (
            <div className="rounded-[var(--radius-card)] bg-tosca-deep p-6 text-cream sm:p-7">
              <p className="font-display text-3xl leading-tight text-cream sm:text-4xl">
                Tertarik dengan {data.name}?
              </p>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-cream/85">
                Ajukan adopsi dari halaman ini. Pengelola akan membaca ceritamu dan menghubungi
                lewat WhatsApp.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                <ButtonLink to={`/adopsi/${data.id}`} variant="secondary">
                  Ajukan adopsi {data.name}
                </ButtonLink>
                {settings.data ? (
                  <a
                    href={waLink(
                      settings.data.whatsapp_number,
                      `Halo Bilik Kucing, saya mau tanya soal ${data.name}.`,
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-cream underline decoration-cream/40 underline-offset-4 hover:decoration-cream"
                  >
                    <WhatsAppIcon size={18} /> Tanya dulu
                  </a>
                ) : null}
              </div>
            </div>
          ) : null}

          <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-ink/15 py-5 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-ink-muted">Vaksin</dt>
              <dd className="mt-0.5 flex items-center gap-1.5 font-semibold text-ink">
                {data.is_vaccinated ? <CheckIcon size={16} /> : null}
                {data.is_vaccinated ? 'Sudah' : 'Belum'}
              </dd>
            </div>
            <div>
              <dt className="text-ink-muted">Steril</dt>
              <dd className="mt-0.5 flex items-center gap-1.5 font-semibold text-ink">
                {data.is_sterilized ? <CheckIcon size={16} /> : null}
                {data.is_sterilized ? 'Sudah' : 'Belum'}
              </dd>
            </div>
            <div>
              <dt className="text-ink-muted">Energi</dt>
              <dd className="mt-0.5 font-semibold text-ink">{data.energy_score} dari 5</dd>
            </div>
          </dl>

          {data.story ? (
            <section className="mt-8">
              <h2 className="text-2xl text-ink">Ceritanya</h2>
              <p className="dropcap mt-3 text-base leading-[1.75] text-ink">{data.story}</p>
            </section>
          ) : null}

          {data.health_notes ? (
            <section className="mt-7">
              <h2 className="text-2xl text-ink">Kesehatannya</h2>
              <p className="mt-2 text-base leading-relaxed text-ink">{data.health_notes}</p>
            </section>
          ) : null}

          {!adoptable && settings.data ? (
            <a
              href={waLink(
                settings.data.whatsapp_number,
                `Halo Bilik Kucing, saya mau tanya soal ${data.name}.`,
              )}
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] border border-ink/25 px-4 text-sm font-semibold text-ink hover:bg-paper"
            >
              <WhatsAppIcon size={18} /> Tanya soal {data.name}
            </a>
          ) : null}
        </div>
      </div>

      {others.data && others.data.items.length > 0 ? (
        <section className="mt-16 border-t border-ink/20 pt-10 sm:mt-24">
          <ChapterHead
            label="Kucing lain"
            title="Yang lain"
            description="Masih ada kucing lain yang sedang mencari rumah."
            action={
              <Link
                to="/kucing"
                className="inline-flex min-h-11 items-center text-sm font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
              >
                Semua kucing
              </Link>
            }
          />
          <div className="mt-8 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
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
