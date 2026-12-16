import { Link } from 'react-router-dom';
import type { Cat } from '@/types/domain';
import { StatusTag } from '@/components/ui/StatusTag';
import { ScoreMeter } from '@/features/cats/ScoreMeter';
import { fadeIn, onPhotoError, primaryPhoto, sizedPhoto } from '@/lib/catPhoto';
import { cn } from '@/lib/cn';
import { usia } from '@/lib/format';
import { catPath } from '@/lib/catPath';

export function CatCard({
  cat,
  headingLevel: Heading = 'h3',
  match,
}: {
  cat: Cat;
  headingLevel?: 'h2' | 'h3';
  /** Skor kecocokan dari screening. Null berarti kucing ini belum ikut dinilai. */
  match?: number | null;
}) {
  const photo = primaryPhoto(cat);

  return (
    <article className="group relative overflow-hidden rounded-card border border-line bg-white transition-[box-shadow,translate] duration-300 ease-out focus-within:shadow-raised hover:-translate-y-1 hover:shadow-raised motion-reduce:hover:translate-y-0">
      <div className="relative aspect-5/4 overflow-hidden bg-track">
        {photo ? (
          <img
            src={sizedPhoto(photo, 720)}
            alt={`Foto ${cat.name}`}
            onError={onPhotoError}
            onLoad={fadeIn.onLoad}
            loading="lazy"
            style={{ viewTransitionName: `kucing-${cat.id}` }}
            className={cn(
              fadeIn.className,
              'size-full object-cover transition-[opacity,scale] duration-500 ease-out group-hover:scale-[1.04]',
            )}
          />
        ) : (
          <span className="grid size-full place-items-center text-sm text-mute">
            Foto belum tersedia
          </span>
        )}
        <StatusTag status={cat.status} className="absolute top-3 left-3" />
        {match === undefined ? null : (
          <span
            className={cn(
              'absolute top-3 right-3 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums',
              match === null ? 'bg-white/90 text-body' : 'bg-green text-white',
            )}
          >
            {match === null ? 'Belum dinilai' : `${Math.round(match)}% cocok`}
          </span>
        )}
      </div>
      <div className="p-4 sm:p-5">
        <Heading className="text-2xl leading-tight text-ink">
          <Link to={catPath(cat)} viewTransition className="after:absolute after:inset-0">
            {cat.name}
          </Link>
        </Heading>
        <p className="mt-1 text-[15px] text-body">
          {cat.gender}, {cat.age_category}
          {usia(cat.age_months) ? ` ${usia(cat.age_months)}` : ''}
        </p>
        <ScoreMeter label="Ramah" score={cat.sociability_score} className="mt-3" />
      </div>
    </article>
  );
}
