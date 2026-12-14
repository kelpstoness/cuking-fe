import { useEffect } from 'react';

/**
 * Data terstruktur schema.org untuk halaman ini. Google membaca JSON-LD yang
 * ditambahkan lewat JavaScript, jadi profil kafe dan artikel bisa tampil
 * lengkap di hasil pencarian tanpa server render.
 */
export function useJsonLd(id: string, data: object | null | undefined) {
  const json = data ? JSON.stringify(data).replace(/</g, '\\u003c') : null;
  useEffect(() => {
    if (!json) return;
    const tag = document.createElement('script');
    tag.type = 'application/ld+json';
    tag.dataset.ld = id;
    tag.textContent = json;
    // Versi statis dari skrip prerender diganti versi terbaru dari API.
    document.head.querySelectorAll(`script[data-ld="${id}"]`).forEach((old) => old.remove());
    document.head.appendChild(tag);
    return () => tag.remove();
  }, [id, json]);
}
