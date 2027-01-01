/** Foto galeri disimpan di repo supaya beranda tidak bergantung pada foto stok atau URL mati. */
export interface HeroCat {
  name: string;
  cat_code?: string;
  /** Dipakai kalau kucing dengan nama/kode ini tidak ada di data API. */
  age_category: string;
  photo: string;
  /** Titik fokus foto saat dipotong, untuk object-position. */
  focus?: string;
}

export const heroCats: HeroCat[] = [
  {
    name: 'Pichi',
    cat_code: 'BK012',
    age_category: 'Dewasa',
    photo: '/media/cats/pichi-bk012.webp',
    focus: '55% 42%',
  },
  {
    name: 'Tofu',
    age_category: 'Dewasa',
    photo: '/media/cats/tofu.webp',
    focus: '50% 56%',
  },
  {
    name: 'Tuna',
    cat_code: 'BK010',
    age_category: 'Dewasa',
    photo: '/media/cats/tuna-bk010.webp',
    focus: '50% 48%',
  },
  {
    name: 'Dusty',
    age_category: 'Dewasa',
    photo: '/media/cats/dusty-hero.webp',
    focus: '50% 44%',
  },
  {
    name: 'Maya',
    age_category: 'Dewasa',
    photo: '/media/cats/maya-hero.webp',
    focus: '48% 30%',
  },
  {
    name: 'Dipsy',
    age_category: 'Dewasa',
    photo: '/media/cats/dipsy.webp',
    focus: '38% 64%',
  },
  {
    name: 'Spot',
    age_category: 'Dewasa',
    photo: '/media/cats/spot.webp',
    focus: '55% 48%',
  },
  {
    name: 'Jelly',
    age_category: 'Dewasa',
    photo: '/media/cats/jelly.webp',
    focus: '54% 38%',
  },
];

const legacyPhotos: Record<string, string> = {
  petsy: '/media/cats/petsy.webp',
  merry: '/media/cats/merry.webp',
  maya: '/media/cats/maya.webp',
  boncil: '/media/cats/boncil.webp',
  micah: '/media/cats/micah.webp',
  loki: '/media/cats/loki.webp',
  tuna: '/media/cats/tuna.webp',
  dusty: '/media/cats/dusty.webp',
};

const byName = new Map(heroCats.map((cat) => [cat.name.toLowerCase(), cat.photo]));

/** Foto lokal untuk kucing yang namanya dikenal, versi kecil kalau `thumb`. */
export function localCatPhoto(name: string, thumb = false): string | null {
  const key = name.trim().toLowerCase();
  const photo = byName.get(key) ?? legacyPhotos[key];
  if (!photo) return null;
  return thumb ? photo.replace(/\.webp$/, '-thumb.webp') : photo;
}
