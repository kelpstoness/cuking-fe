import type { HTMLAttributes } from 'react';
import { useReveal } from '@/lib/useReveal';
import { cn } from '@/lib/cn';

/** Seksi yang naik pelan sekali saat pertama masuk layar. */
export function RevealSection({ className, ...props }: HTMLAttributes<HTMLElement>) {
  const ref = useReveal<HTMLElement>();
  return <section ref={ref} className={cn('reveal', className)} {...props} />;
}
