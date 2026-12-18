import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * Kolom cari yang nilainya ikut tersimpan di URL (`?q=`).
 *
 * Teks disimpan di state dulu dan baru masuk URL setelah pengguna berhenti mengetik. Kalau input
 * langsung dikendalikan URL, huruf yang diketik cepat tertimpa nilai URL yang lama.
 */
export function useUrlSearch() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const [typed, setTyped] = useState(q);
  const written = useRef(q);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    // Hanya untuk perubahan dari luar kolom cari, misalnya tombol kembali.
    if (q === written.current) return;
    clearTimeout(timer.current);
    written.current = q;
    setTyped(q);
  }, [q]);

  /** Tulis saringan ke URL beserta teks yang sedang diketik. */
  const write = (next: URLSearchParams, text = typed) => {
    clearTimeout(timer.current);
    const value = text.trim();
    if (value) next.set('q', value);
    else next.delete('q');
    written.current = value;
    setParams(next, { replace: true });
  };

  const search = (text: string) => {
    setTyped(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const next = new URLSearchParams(params);
      next.delete('hal');
      write(next, text);
    }, 300);
  };

  const reset = () => {
    setTyped('');
    write(new URLSearchParams(), '');
  };

  return { params, q, typed, search, write, reset };
}
