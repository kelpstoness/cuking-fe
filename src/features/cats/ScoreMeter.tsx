import { cn } from '@/lib/cn';

export function ScoreMeter({
  label,
  score,
  className,
  dense = false,
}: {
  label: string;
  score: number | null;
  className?: string;
  /** Batang lebih pendek di HP untuk kartu galeri dua kolom. */
  dense?: boolean;
}) {
  // Backend tidak menyimpan skor ini untuk sebagian kucing. Baris kosong lebih
  // jujur daripada lima kotak yang mengarang angka.
  if (score == null) return null;
  return (
    <p
      className={cn(
        'flex items-center text-[13px] text-mute sm:gap-2.5',
        dense ? 'gap-2' : 'gap-2.5',
        className,
      )}
    >
      <span>
        {label}
        <span className="sr-only"> {score} dari 5</span>
      </span>
      <span className="flex gap-1" aria-hidden>
        {[1, 2, 3, 4, 5].map((value) => (
          <span
            key={value}
            className={cn(
              'h-1.5 rounded-full sm:w-4',
              dense ? 'w-3' : 'w-4',
              value <= score ? 'bg-green' : 'bg-line',
            )}
          />
        ))}
      </span>
    </p>
  );
}
