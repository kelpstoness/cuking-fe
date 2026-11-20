import { useEffect, useRef } from 'react';

/** Geser elemen sedikit saat halaman digulir. Dipakai tipis saja di hero. */
export function useParallax(strength = 0.05, max = 28) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        const offset = Math.min(window.scrollY * strength, max);
        el.style.transform = `translate3d(0, ${offset}px, 0)`;
        frame = 0;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [strength, max]);

  return ref;
}
