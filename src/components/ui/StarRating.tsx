import { StarIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';

export function StarRating({
  legend,
  value,
  onChange,
  labels,
  onGreen = false,
}: {
  legend: string;
  value: number;
  onChange: (value: number) => void;
  /** Untuk latar primary terang: pertanyaan jadi judul banner dengan teks dan bintang gelap. */
  onGreen?: boolean;
  /** Arti tiap bintang, dari 1 sampai 5. */
  labels?: [string, string, string, string, string];
}) {
  return (
    <fieldset>
      <legend
        className={cn(
          onGreen
            ? 'font-display text-2xl leading-tight font-extrabold text-ink sm:text-3xl'
            : 'text-sm font-semibold',
        )}
      >
        {legend}
      </legend>
      <div className="mt-1 flex flex-wrap items-center gap-x-3">
        <div className="-ml-2 flex">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => onChange(star)}
              aria-label={labels ? `${star} bintang, ${labels[star - 1]}` : `${star} bintang`}
              aria-pressed={value === star}
              className={cn(
                'grid size-12 place-items-center rounded-lg',
                onGreen
                  ? star <= value
                    ? 'text-ink'
                    : 'text-body hover:text-ink'
                  : star <= value
                    ? 'text-green'
                    : 'text-field hover:text-body',
              )}
            >
              <StarIcon size={30} weight={star <= value ? 'fill' : 'regular'} />
            </button>
          ))}
        </div>
        {labels ? (
          <p className="text-[15px] text-body" aria-live="polite">
            {value > 0 ? (
              <span className="font-semibold text-ink">
                {labels[value - 1]}
              </span>
            ) : (
              `1 ${labels[0].toLowerCase()}, 5 ${labels[4].toLowerCase()}`
            )}
          </p>
        ) : null}
      </div>
    </fieldset>
  );
}
