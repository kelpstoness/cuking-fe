import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface ChipOption<T extends string> {
  value: T;
  label: string;
  count?: number;
  icon?: ReactNode;
}

/** Saringan satu pilihan. Di ponsel jadi satu baris yang bisa digeser. */
export function FilterChips<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: ChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="-mx-5 flex [scrollbar-width:none] gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-0"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors sm:min-h-9',
              active
                ? 'border-green bg-green text-white'
                : 'border-line bg-white text-body hover:border-field',
            )}
          >
            {option.icon ? (
              <span aria-hidden className={active ? 'text-mint' : 'text-mute'}>
                {option.icon}
              </span>
            ) : null}
            {option.label}
            {option.count !== undefined ? (
              <span className={cn('tabular-nums', active ? 'text-mint' : 'text-mute')}>
                {option.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
