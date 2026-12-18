import { useEffect, useState } from 'react';

/** Nilai yang baru ikut berubah setelah pengguna berhenti mengetik, supaya server tidak ditanya tiap huruf. */
export function useDebounced<T>(value: T, delay = 300): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}
