/**
 * Foto galeri beranda sengaja disimpan di repo, bukan diambil dari database.
 * Foto di database bisa berupa foto stok atau mati, sedangkan beranda harus
 * selalu menampilkan kucing yang benar-benar ada di kafe.
 */
export interface HeroCat {
  name: string;
  /** Dipakai kalau kucing dengan nama ini tidak ada di data API. */
  age_category: string;
  photo: string;
  /** Titik fokus foto saat dipotong, untuk object-position. */
  focus?: string;
}

export const heroCats: HeroCat[] = [
  { name: 'Petsy', age_category: 'Dewasa', photo: '/media/cats/petsy.webp' },
  { name: 'Merry', age_category: 'Dewasa', photo: '/media/cats/merry.webp' },
  { name: 'Maya', age_category: 'Dewasa', photo: '/media/cats/maya.webp' },
  { name: 'Boncil', age_category: 'Dewasa', photo: '/media/cats/boncil.webp' },
  { name: 'Micah', age_category: 'Remaja', photo: '/media/cats/micah.webp' },
  { name: 'Loki', age_category: 'Dewasa', photo: '/media/cats/loki.webp' },
  { name: 'Tuna', age_category: 'Dewasa', photo: '/media/cats/tuna.webp' },
  { name: 'Dusty', age_category: 'Kitten', photo: '/media/cats/dusty.webp' },
];

const byName = new Map(heroCats.map((cat) => [cat.name.toLowerCase(), cat]));

/** Foto lokal untuk kucing yang namanya dikenal, versi kecil kalau `thumb`. */
export function localCatPhoto(name: string, thumb = false): string | null {
  const found = byName.get(name.trim().toLowerCase());
  if (!found) return null;
  return thumb ? found.photo.replace(/\.webp$/, '-thumb.webp') : found.photo;
}
