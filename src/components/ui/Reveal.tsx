import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  /**
   * up: konten naik sedikit. mask: foto terungkap dari bawah seperti halaman
   * dibuka. fade: hanya opasitas, untuk teks yang sudah dekat dengan lipatan.
   */
  variant?: 'up' | 'mask' | 'fade';
}

/**
 * Munculkan konten saat masuk viewport.
 *
 * Konten yang sudah terlihat saat halaman dibuka tampil langsung tanpa animasi,
 * supaya tidak ada frame pudar di atas lipatan. Kalau IntersectionObserver tidak
 * ada atau pengguna minta gerak minim, konten juga langsung tampil.
 */
export function Reveal({ children, delay = 0, className, variant = 'up' }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [instant, setInstant] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) {
      setInstant(true);
      setShown(true);
    }
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      setInstant(true);
      setShown(true);
      return;
    }

    let fired = false;
    const observer = new IntersectionObserver(
      (entries) => {
        fired = true;
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.02 },
    );
    observer.observe(el);

    // Jaring pengaman hanya untuk observer yang benar-benar tidak pernah jalan.
    // Kalau observer aktif, konten di bawah lipatan tetap menunggu digulir.
    const timer = window.setTimeout(() => {
      if (fired) return;
      setInstant(true);
      setShown(true);
    }, 1600);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  const mask = variant === 'mask';

  if (mask) {
    return (
      <div ref={ref} className={className}>
        <div
          className={cn('reveal-mask', shown && 'reveal-mask-in', instant && 'reveal-instant')}
          style={!instant && delay ? { transitionDelay: `${delay}ms` } : undefined}
        >
          {children}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={cn(
        'reveal',
        shown && 'reveal-in',
        instant && 'reveal-instant',
        variant === 'fade' && 'reveal-fade',
        className,
      )}
      style={!instant && delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
