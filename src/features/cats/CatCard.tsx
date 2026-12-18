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
  recommended = false,
  dense = false,
}: {
  cat: Cat;
  headingLevel?: 'h2' | 'h3';
  /** Masuk tiga teratas hasil screening pengunjung. */
  recommended?: boolean;
  /** Galeri memakai dua kolom di HP, jadi teks dan jarak di kartu dikecilkan di bawah 640 px. */
  dense?: boolean;
}) {
  const photo = primaryPhoto(cat);

  return (
    <article
      className={cn(
        'group relative overflow-hidden rounded-card border bg-white transition-[box-shadow,translate] duration-300 ease-out focus-within:shadow-raised hover:-translate-y-1 hover:shadow-raised motion-reduce:hover:translate-y-0',
        recommended ? 'border-green ring-1 ring-green' : 'border-line',
      )}
    >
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
        <StatusTag
          status={cat.status}
          className={cn('absolute sm:top-3 sm:left-3', dense ? 'top-2 left-2' : 'top-3 left-3')}
        />
      </div>
      <div className={cn('sm:p-5', dense ? 'p-3' : 'p-4')}>
        {recommended ? (
          <p
            className={cn(
              'mb-1 font-semibold text-green sm:text-[15px]',
              dense ? 'text-[13px] leading-snug' : 'text-[15px]',
            )}
          >
            Rekomendasi untukmu
          </p>
        ) : null}
        <Heading
          className={cn('leading-tight text-ink sm:text-2xl', dense ? 'text-xl' : 'text-2xl')}
        >
          <Link to={catPath(cat)} viewTransition className="after:absolute after:inset-0">
            {cat.name}
          </Link>
        </Heading>
        <p className={cn('mt-1 text-body sm:text-[15px]', dense ? 'text-[13px]' : 'text-[15px]')}>
          {cat.gender}, {cat.age_category}
          {usia(cat.age_months) ? ` ${usia(cat.age_months)}` : ''}
        </p>
        <ScoreMeter label="Ramah" score={cat.sociability_score} dense={dense} className="mt-3" />
      </div>
    </article>
  );
}
