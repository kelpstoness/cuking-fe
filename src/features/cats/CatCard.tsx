import { Link } from 'react-router-dom';
import type { Cat } from '@/types/domain';
import { CatStatusChip } from '@/components/ui/StatusPill';

/**
 * Satu anatomi kartu kucing untuk beranda, katalog, dan blok "yang lain":
 * foto penuh dengan status di sudutnya, nama, lalu dua keterangan singkat.
 */
export function CatCard({
  cat,
  size = 'md',
  headingLevel: Heading = 'h3',
}: {
  cat: Cat;
  size?: 'md' | 'lg';
  headingLevel?: 'h2' | 'h3';
}) {
  const photo = cat.photos.find((item) => item.is_primary)?.photo_url ?? cat.photos[0]?.photo_url;
  const nama = size === 'lg' ? 'text-3xl' : 'text-2xl';

  return (
    <article className="group flex flex-col">
      <Link
        to={`/kucing/${cat.id}`}
        className="relative block aspect-4/5 overflow-hidden rounded-[var(--radius-card)] bg-shell"
        aria-label={`Lihat profil ${cat.name}`}
      >
        {photo ? (
          <img
            src={photo}
            alt={`Foto ${cat.name}`}
            loading="lazy"
            className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <span className="grid size-full place-items-center px-4 text-center text-sm text-ink-muted">
            Foto {cat.name} belum tersedia
          </span>
        )}
        <span className="absolute left-3 top-3">
          <CatStatusChip status={cat.status} />
        </span>
      </Link>

      <div className="mt-3 flex items-baseline justify-between gap-3">
        <Heading className={`${nama} leading-none text-ink`}>
          <Link
            to={`/kucing/${cat.id}`}
            className="inline-flex min-h-8 items-center decoration-ink/30 underline-offset-4 hover:underline"
          >
            {cat.name}
          </Link>
        </Heading>
        <span className="shrink-0 text-xs font-semibold text-ink-muted">
          {cat.age_category} {cat.age_months} bln
        </span>
      </div>

      <p className="mt-1.5 text-sm text-ink-muted">
        {cat.gender}
        {cat.personality_tags.length > 0 ? ` · ${cat.personality_tags.slice(0, 2).join(', ')}` : ''}
      </p>
    </article>
  );
}
