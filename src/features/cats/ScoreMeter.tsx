import { cn } from '@/lib/cn';

export function ScoreMeter({
  label,
  score,
  className,
}: {
  label: string;
  score: number | null;
  className?: string;
}) {
  // Backend tidak menyimpan skor ini untuk sebagian kucing. Baris kosong lebih
  // jujur daripada lima kotak yang mengarang angka.
  if (score == null) return null;
  return (
    <p className={cn('flex items-center gap-2.5 text-[13px] text-mute', className)}>
      <span>
        {label}
        <span className="sr-only"> {score} dari 5</span>
      </span>
      <span className="flex gap-1" aria-hidden>
        {[1, 2, 3, 4, 5].map((value) => (
          <span
            key={value}
            className={cn('h-1.5 w-4 rounded-full', value <= score ? 'bg-green' : 'bg-line')}
          />
        ))}
      </span>
    </p>
  );
}
