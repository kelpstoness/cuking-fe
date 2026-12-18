import { useRef, useState } from 'react';
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import { catPhotoThumb, fadeIn, onPhotoError, sizedPhoto } from '@/lib/catPhoto';
import { cn } from '@/lib/cn';
import type { Cat } from '@/types/domain';

const arrow =
  'absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white text-ink shadow-raised transition-opacity disabled:opacity-40';

/** Digeser dengan jari, tombol panah, atau thumbnail. Satu foto tampil tanpa kontrol. */
export function PhotoCarousel({ cat }: { cat: Cat }) {
  // Foto utama selalu pertama, karena itu yang tampil di kartu galeri.
  const photos = [...cat.photos].sort((a, b) => Number(b.is_primary) - Number(a.is_primary));
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const many = photos.length > 1;

  const go = (next: number) => {
    const track = trackRef.current;
    if (!track) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left: next * track.clientWidth, behavior: calm ? 'instant' : 'smooth' });
  };

  if (photos.length === 0) {
    return (
      <div className="grid aspect-square place-items-center rounded-photo bg-track text-mute lg:aspect-5/6">
        Foto belum tersedia
      </div>
    );
  }

  return (
    <div role={many ? 'group' : undefined} aria-label={many ? `Foto ${cat.name}` : undefined}>
      <div className="relative">
        <div
          ref={trackRef}
          tabIndex={many ? 0 : undefined}
          role={many ? 'region' : undefined}
          aria-label={many ? 'Geser untuk melihat foto lain' : undefined}
          onScroll={(event) => {
            const track = event.currentTarget;
            if (track.clientWidth > 0) setIndex(Math.round(track.scrollLeft / track.clientWidth));
          }}
          onKeyDown={(event) => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            event.preventDefault();
            const next = index + (event.key === 'ArrowRight' ? 1 : -1);
            if (next >= 0 && next < photos.length) go(next);
          }}
          className="flex aspect-square snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain rounded-photo bg-track focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green lg:aspect-5/6"
        >
          {photos.map((photo, position) => (
            <img
              key={photo.id}
              src={sizedPhoto(photo.photo_url, 1100)}
              alt={
                many
                  ? `Foto ${cat.name}, ${position + 1} dari ${photos.length}`
                  : `Foto ${cat.name}`
              }
              onError={onPhotoError}
              onLoad={fadeIn.onLoad}
              fetchPriority={position === 0 ? 'high' : undefined}
              loading={position === 0 ? undefined : 'lazy'}
              style={position === 0 ? { viewTransitionName: `kucing-${cat.id}` } : undefined}
              className={cn(fadeIn.className, 'size-full shrink-0 snap-center object-cover')}
            />
          ))}
        </div>
        {many ? (
          <>
            <button
              type="button"
              aria-label="Foto sebelumnya"
              disabled={index === 0}
              onClick={() => go(index - 1)}
              className={cn(arrow, 'left-3')}
            >
              <CaretLeftIcon size={20} weight="bold" />
            </button>
            <button
              type="button"
              aria-label="Foto berikutnya"
              disabled={index === photos.length - 1}
              onClick={() => go(index + 1)}
              className={cn(arrow, 'right-3')}
            >
              <CaretRightIcon size={20} weight="bold" />
            </button>
            <p
              aria-live="polite"
              className="absolute right-3 bottom-3 rounded-full bg-ink px-3 py-1 text-sm font-semibold text-white tabular-nums"
            >
              <span className="sr-only">Foto </span>
              {index + 1}/{photos.length}
            </p>
          </>
        ) : null}
      </div>
      {many ? (
        <div className="mt-3 flex flex-wrap gap-2.5">
          {photos.map((photo, position) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => go(position)}
              aria-label={`Buka foto ${position + 1}`}
              aria-pressed={position === index}
              className={cn(
                'size-14 overflow-hidden rounded-photo border-2 transition-[border-color,opacity] sm:size-18',
                position === index
                  ? 'border-green'
                  : 'border-transparent opacity-75 hover:opacity-100',
              )}
            >
              <img
                src={sizedPhoto(catPhotoThumb(photo.photo_url), 160)}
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
  );
}
