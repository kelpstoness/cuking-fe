import { useCallback, useRef } from 'react';

/** Memasang kelas in-view sekali saat elemen masuk layar, lalu berhenti mengamati. */
export function useReveal<T extends HTMLElement>() {
  const observerRef = useRef<IntersectionObserver | null>(null);

  return useCallback((node: T | null) => {
    observerRef.current?.disconnect();
    observerRef.current = null;
    if (!node || node.classList.contains('in-view')) return;
    if (typeof IntersectionObserver === 'undefined') {
      node.classList.add('in-view');
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          node.classList.add('in-view');
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    observer.observe(node);
    observerRef.current = observer;
  }, []);
}
