import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Cat } from '@/types/domain';
import { isMockMode } from '@/lib/api';
import { cn } from '@/lib/cn';
import { fadeIn, onPhotoError, primaryPhoto, sizedPhoto } from '@/lib/catPhoto';
import { heroCats } from './heroCats';
import { catPath } from '@/lib/catPath';

/** Perbandingan tinggi dua foto per kolom, supaya ritmenya tidak seragam. */
const ratios = [
  ['grow-[3]', 'grow-[2]'],
  ['grow-[2]', 'grow-[2.7]'],
  ['grow-[2.5]', 'grow-[2.2]'],
  ['grow-[2]', 'grow-[3]'],
];

interface GalleryTile {
  key: string;
  name: string;
  ageCategory: string;
  photo: string;
  focus?: string;
  to: string | null;
  isLive: boolean;
}

function buildLiveTiles(cats: Cat[]): GalleryTile[] {
  const withPhoto = cats.filter((cat) => primaryPhoto(cat));
  const activeWithPhoto = withPhoto.filter((cat) => cat.status !== 'Diadopsi');
  const adoptedWithPhoto = withPhoto.filter((cat) => cat.status === 'Diadopsi');
  const withoutPhoto = cats.filter((cat) => !primaryPhoto(cat) && cat.status !== 'Diadopsi');
  return [...activeWithPhoto, ...adoptedWithPhoto, ...withoutPhoto].slice(0, 8).map((cat) => ({
    key: cat.id,
    name: cat.name,
    ageCategory: cat.age_category,
    photo: primaryPhoto(cat) ?? '',
    to: catPath(cat),
    isLive: true,
  }));
}

/**
 * Mode mock memakai foto lokal `heroCats`.
 * Mode live mengambil langsung dari endpoint `/cats` di BE.
 */
export function CatGallery({ cats, loading = false }: { cats: Cat[]; loading?: boolean }) {
  const liveMap = new Map(cats.map((cat) => [cat.name.trim().toLowerCase(), cat]));
  const tiles: GalleryTile[] = isMockMode
    ? heroCats.map((hero) => {
        const match = liveMap.get(hero.name.toLowerCase());
        return {
          key: hero.name,
          name: hero.name,
          ageCategory: match?.age_category ?? hero.age_category,
          photo: hero.photo,
          focus: hero.focus,
          to: match ? catPath(match) : null,
          isLive: false,
        };
      })
    : buildLiveTiles(cats);

  const showSkeleton = !isMockMode && loading && tiles.length === 0;
  if (!isMockMode && !loading && tiles.length === 0) return null;
  const columns = ratios.map((ratio, column) => ({
    ratio,
    items: showSkeleton
      ? [0, 1].map((row) => ({ key: `sk-${column}-${row}`, row }))
      : tiles.filter((_, index) => index % 4 === column),
  }));

  return (
    <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-3 lg:grid-cols-4">
      {columns.map((column, index) => (
        <div
          key={index}
          className={cn(
            'flex h-[20rem] flex-col gap-2.5 md:h-[29rem] md:gap-3 lg:h-[31.5rem]',
            // Di HP cukup dua kolom (empat foto). Delapan kucing yang sama sudah tampil
            // lagi di bagian "Kenalan dulu" tepat di bawahnya.
            index >= 2 && 'max-md:hidden',
            index === 3 && 'md:max-lg:hidden',
          )}
        >
          {showSkeleton
            ? column.items.map((item) => {
                const row = (item as { row: number }).row;
                return (
                  <div
                    key={item.key}
                    aria-hidden
                    className={cn(
                      'shimmer min-h-0 basis-0 rounded-photo',
                      column.ratio[row],
                    )}
                  />
                );
              })
            : (column.items as GalleryTile[]).map((tile, row) => {
                const className = cn(
                  'group relative min-h-0 basis-0 overflow-hidden rounded-photo bg-track',
                  column.ratio[row] ?? 'grow-[2]',
                );
                const imgSrc = tile.isLive
                  ? tile.photo
                    ? sizedPhoto(tile.photo, 720)
                    : ''
                  : tile.photo;
                const body: ReactNode = (
                  <>
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt=""
                        fetchPriority={index < 2 && row === 0 ? 'high' : undefined}
                        onLoad={fadeIn.onLoad}
                        onError={tile.isLive ? onPhotoError : undefined}
                        style={tile.focus ? { objectPosition: tile.focus } : undefined}
                        className={cn(
                          // Baris pertama tampil langsung karena itu gambar terbesar di layar
                          // pertama. Sisanya memudar masuk setelah termuat.
                          row === 0 ? undefined : fadeIn.className,
                          'absolute inset-0 size-full object-cover transition-[opacity,scale] duration-500 group-hover:scale-[1.03]',
                        )}
                      />
                    ) : null}
                    <span className="absolute bottom-2 left-2 rounded-photo bg-white px-2.5 py-1.5 leading-tight md:bottom-2.5 md:left-2.5">
                      <span className="block text-sm font-semibold text-ink">{tile.name}</span>
                      <span className="block text-xs text-mute">{tile.ageCategory}</span>
                    </span>
                  </>
                );
                return tile.to ? (
                  <Link key={tile.key} to={tile.to} className={className}>
                    {body}
                  </Link>
                ) : (
                  <div key={tile.key} className={className}>
                    {body}
                  </div>
                );
              })}
        </div>
      ))}
    </div>
  );
}
