import { cn } from '@/lib/cn';

/** Centang yang tergambar sekali saat sesuatu berhasil terkirim. */
export function SuccessCheck({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden
      className={cn('size-12 animate-pop text-green', className)}
      fill="none"
    >
      <circle cx="24" cy="24" r="22" className="fill-mint" />
      <path
        d="M14.5 24.5l6.5 6.5 13-14"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        className="animate-draw"
      />
    </svg>
  );
}
