import { useState } from 'react';
import { cn } from '@/lib/cn';

const LENGTH = 6;

/**
 * Satu input asli di atas enam kotak. Dengan begitu tempel, hapus, isi otomatis
 * dari pesan, dan pembaca layar bekerja seperti kolom teks biasa.
 */
export function OtpInput({
  id,
  value,
  onChange,
  invalid,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, LENGTH))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-invalid={invalid || undefined}
        className="absolute inset-0 z-10 size-full cursor-text opacity-0"
      />
      <div className="grid grid-cols-6 gap-2 sm:gap-2.5" aria-hidden>
        {Array.from({ length: LENGTH }).map((_, index) => {
          const active = focused && index === Math.min(value.length, LENGTH - 1);
          return (
            <span
              key={index}
              className={cn(
                'grid h-14 place-items-center rounded-control border bg-white font-display text-2xl font-extrabold text-ink sm:h-15',
                invalid
                  ? 'border-brick ring-1 ring-brick'
                  : active
                    ? 'border-green ring-1 ring-green'
                    : 'border-field',
              )}
            >
              {value[index] ?? ''}
            </span>
          );
        })}
      </div>
    </div>
  );
}
