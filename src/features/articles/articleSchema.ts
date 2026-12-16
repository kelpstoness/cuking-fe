/**
 * Format isi artikel yang dipakai bersama oleh editor admin dan halaman publik.
 * Editor hanya bisa menghasilkan format di sini, dan ArticleBody hanya merender format di sini.
 * cuking-be membersihkan HTML dengan daftar yang lebih longgar (mengizinkan `class` apa pun),
 * jadi pembatasan nilai class dan asal gambar tetap dilakukan di sisi ini.
 */

const MOCK = ((import.meta.env.VITE_API_MODE as string | undefined) ?? 'mock') !== 'live';

/** Rata teks untuk p, h2, h3. Tanpa class berarti rata kiri. */
export const TEXT_ALIGN = ['text-center', 'text-right'] as const;
export type TextAlign = (typeof TEXT_ALIGN)[number];

export const IMAGE_SIZES = [
  { value: 'img-full', label: 'Penuh' },
  { value: 'img-wide', label: 'Sedang' },
  { value: 'img-small-left', label: 'Kecil, kiri' },
  { value: 'img-small-right', label: 'Kecil, kanan' },
] as const;
export type ImageSize = (typeof IMAGE_SIZES)[number]['value'];
export const DEFAULT_IMAGE_SIZE: ImageSize = 'img-wide';

/** Tag yang dikenali editor. Dipakai untuk memberi tahu admin kalau artikel lama punya format lain. */
export const SUPPORTED_TAGS = new Set([
  'P',
  'H2',
  'H3',
  'UL',
  'OL',
  'LI',
  'BLOCKQUOTE',
  'STRONG',
  'B',
  'EM',
  'I',
  'A',
  'BR',
  'IMG',
]);

export function pickClass<T extends string>(
  className: string | null,
  allowed: readonly T[],
): T | null {
  if (!className) return null;
  const tokens = className.split(/\s+/);
  return allowed.find((value) => tokens.includes(value)) ?? null;
}

/** Gambar isi artikel hanya dari Cloudinary (https). Mode data contoh juga menerima data URL dan /media. */
export function safeImageSrc(src: string | null): string | null {
  if (!src) return null;
  if (MOCK && (src.startsWith('data:image/') || src.startsWith('/media/'))) return src;
  try {
    const url = new URL(src);
    return url.protocol === 'https:' && url.hostname === 'res.cloudinary.com' ? url.href : null;
  } catch {
    return null;
  }
}

/** Ukuran gambar setelah dipotong backend (sisi terpanjang 1200 px), untuk width/height di HTML. */
export function fittedSize(width: number, height: number, max = 1200) {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}
