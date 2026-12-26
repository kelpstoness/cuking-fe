const RELOAD_KEY = 'cuking.chunk-reload';
const COOLDOWN_MS = 15_000;

const CHUNK_ERROR_PATTERNS = [
  /failed to fetch dynamically imported module/i,
  /importing a module script failed/i,
  /error loading dynamically imported module/i,
  /unable to preload css/i,
];

export function isChunkLoadError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : typeof error === 'object' && error !== null && 'message' in error
          ? String((error as { message: unknown }).message)
          : '';
  return CHUNK_ERROR_PATTERNS.some((pattern) => pattern.test(message));
}

/** Muat ulang halaman sekali saja saat chunk lama tidak ditemukan setelah deploy baru. */
export function reloadOnceForChunkError(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = sessionStorage.getItem(RELOAD_KEY);
    if (raw) {
      const prev = JSON.parse(raw) as { path?: string; at?: number };
      if (
        prev.path === window.location.pathname &&
        typeof prev.at === 'number' &&
        Date.now() - prev.at < COOLDOWN_MS
      ) {
        return false;
      }
    }
    sessionStorage.setItem(
      RELOAD_KEY,
      JSON.stringify({ path: window.location.pathname, at: Date.now() }),
    );
  } catch {
    // Jika sessionStorage diblokir, jangan paksa auto-reload supaya tidak berputar terus.
    return false;
  }
  window.location.reload();
  return true;
}
