import { Link } from 'react-router-dom';
import type { Cat } from '@/types/domain';
import { usia } from '@/lib/format';
import { onPhotoError, primaryPhoto } from '@/lib/catPhoto';
import { cn } from '@/lib/cn';

/** Perbandingan tinggi dua foto per kolom, supaya ritmenya tidak seragam. */
const ratios = [
  ['grow-[3]', 'grow-[2]'],
  ['grow-[2]', 'grow-[2.7]'],
  ['grow-[2.5]', 'grow-[2.2]'],
  ['grow-[2]', 'grow-[3]'],
];

export function CatGallery({ cats }: { cats: Cat[] }) {
  const columns = ratios
    .map((ratio, column) => ({ ratio, cats: cats.filter((_, index) => index % 4 === column) }))
    .filter((column) => column.cats.length > 0);

  return (
    <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-3 lg:grid-cols-4">
      {columns.map((column, index) => (
        <div
          key={index}
          className={cn(
            'flex h-[25rem] flex-col gap-2.5 md:h-[29rem] md:gap-3 lg:h-[31.5rem]',
            index === 3 && 'md:max-lg:hidden',
          )}
        >
          {column.cats.map((cat, row) => (
            <Link
              key={cat.id}
              to={`/kucing/${cat.id}`}
              className={cn(
                'group relative min-h-0 basis-0 overflow-hidden rounded-photo bg-track',
                column.ratio[row],
              )}
            >
              {primaryPhoto(cat) ? (
                <img
                  src={primaryPhoto(cat)}
                  alt=""
                  onError={onPhotoError}
                  className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              ) : null}
              <span className="absolute bottom-2 left-2 rounded-photo bg-white px-2.5 py-1.5 leading-tight md:bottom-2.5 md:left-2.5">
                <span className="block text-sm font-semibold text-ink">{cat.name}</span>
                <span className="block text-xs text-mute">
                  {cat.age_category}
                  {usia(cat.age_months) ? `, ${usia(cat.age_months)}` : ''}
                </span>
              </span>
            </Link>
          ))}
        </div>
      ))}
    </div>
  );
}
