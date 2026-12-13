import { Link } from 'react-router-dom';
import type { Cat } from '@/types/domain';
import { StatusTag } from '@/components/ui/StatusTag';
import { ScoreMeter } from '@/features/cats/ScoreMeter';
import { onPhotoError, primaryPhoto } from '@/lib/catPhoto';
import { usia } from '@/lib/format';

export function CatCard({
  cat,
  headingLevel: Heading = 'h3',
}: {
  cat: Cat;
  headingLevel?: 'h2' | 'h3';
}) {
  const photo = primaryPhoto(cat);

  return (
    <article className="group relative overflow-hidden rounded-card border border-line bg-white transition-shadow focus-within:shadow-raised hover:shadow-raised">
      <div className="relative aspect-5/4 bg-track">
        {photo ? (
          <img
            src={photo}
            alt={`Foto ${cat.name}`}
            onError={onPhotoError}
            loading="lazy"
            className="size-full object-cover"
          />
        ) : (
          <span className="grid size-full place-items-center text-sm text-mute">
            Foto belum tersedia
          </span>
        )}
        <StatusTag status={cat.status} className="absolute top-3 left-3" />
      </div>
      <div className="p-4 sm:p-5">
        <Heading className="text-2xl leading-tight text-ink">
          <Link to={`/kucing/${cat.id}`} className="after:absolute after:inset-0">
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
