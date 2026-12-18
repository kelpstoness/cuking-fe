import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Cat } from '@/types/domain';
import { cn } from '@/lib/cn';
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

/** Foto dari heroCats (lokal). Data API hanya menautkan kartu ke profil. */
export function CatGallery({ cats }: { cats: Cat[] }) {
  const live = new Map(cats.map((cat) => [cat.name.trim().toLowerCase(), cat]));
  const columns = ratios.map((ratio, column) => ({
    ratio,
    cats: heroCats.filter((_, index) => index % 4 === column),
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
          {column.cats.map((hero, row) => {
            const match = live.get(hero.name.toLowerCase());
            const className = cn(
              'group relative min-h-0 basis-0 overflow-hidden rounded-photo bg-track',
              column.ratio[row],
            );
            const body: ReactNode = (
              <>
                <img
                  src={hero.photo}
                  alt=""
                  fetchPriority={index < 2 && row === 0 ? 'high' : undefined}
                  onLoad={fadeIn.onLoad}
                  style={hero.focus ? { objectPosition: hero.focus } : undefined}
                  className={cn(
                    // Baris pertama tampil langsung karena itu gambar terbesar di layar
                    // pertama. Sisanya memudar masuk setelah termuat.
                    row === 0 ? undefined : fadeIn.className,
                    'absolute inset-0 size-full object-cover transition-[opacity,scale] duration-500 group-hover:scale-[1.03]',
                  )}
                />
                <span className="absolute bottom-2 left-2 rounded-photo bg-white px-2.5 py-1.5 leading-tight md:bottom-2.5 md:left-2.5">
                  <span className="block text-sm font-semibold text-ink">{hero.name}</span>
                  <span className="block text-xs text-mute">
                    {match?.age_category ?? hero.age_category}
                  </span>
                </span>
              </>
            );
            return match ? (
              <Link key={hero.name} to={catPath(match)} className={className}>
                {body}
              </Link>
            ) : (
              <div key={hero.name} className={className}>
                {body}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
