import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Cat } from '@/types/domain';
import { cn } from '@/lib/cn';
import { isMockMode } from '@/lib/api';
import { fadeIn } from '@/lib/catPhoto';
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
}

/**
 * Galeri hero selalu memakai foto lokal `heroCats`, di mode mock maupun live, supaya
 * beranda tetap utuh walau data kucing di server kosong atau fotonya belum diunggah.
 * Dicocokkan lewat `cat_code` dulu lalu nama agar sinkron dengan profil API.
 */
export function CatGallery({ cats }: { cats: Cat[] }) {
  const byCode = new Map<string, Cat>();
  const byName = new Map<string, Cat>();
  for (const cat of cats) {
    if (cat.cat_code?.trim()) byCode.set(cat.cat_code.trim().toUpperCase(), cat);
    byName.set(cat.name.trim().toLowerCase(), cat);
  }
  const tiles: GalleryTile[] = heroCats.map((hero) => {
    const match =
      (hero.cat_code ? byCode.get(hero.cat_code.toUpperCase()) : undefined) ??
      byName.get(hero.name.toLowerCase());
    return {
      key: hero.photo,
      name: match?.name ?? hero.name,
      ageCategory: match?.age_category ?? hero.age_category,
      photo: hero.photo,
      focus: hero.focus,
      to: match
        ? catPath(match)
        : !isMockMode && hero.cat_code
          ? catPath({ id: '', name: hero.name, cat_code: hero.cat_code })
          : null,
    };
  });

  const columns = ratios.map((ratio, column) => ({
    ratio,
    items: tiles.filter((_, index) => index % 4 === column),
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
          {column.items.map((tile, row) => {
            const className = cn(
              'group relative min-h-0 basis-0 overflow-hidden rounded-photo bg-track',
              column.ratio[row] ?? 'grow-[2]',
            );
            const body: ReactNode = (
              <>
                {tile.photo ? (
                  <img
                    src={tile.photo}
                    alt=""
                    fetchPriority={index < 2 && row === 0 ? 'high' : undefined}
                    onLoad={fadeIn.onLoad}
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
