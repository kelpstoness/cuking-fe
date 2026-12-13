import { useEffect, useState } from 'react';

/** BE menolak kirim ulang kode dalam 60 detik untuk email yang sama. */
export const OTP_COOLDOWN = 60;

export function useCooldown(initial = 0) {
  const [left, setLeft] = useState(initial);
  const running = left > 0;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setLeft((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  return { left, start: () => setLeft(OTP_COOLDOWN) };
}
