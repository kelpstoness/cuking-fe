/**
 * Foto katalog disimpan 900 px, terlalu berat untuk daftar berukuran 96 px.
 * Varian `-thumb` dipakai kalau ada; kalau tidak ada, `onError` di pemanggil
 * mengembalikan gambar ke foto asli.
 */
export function catPhotoThumb(url: string) {
  return url.startsWith('/media/cats/') && url.endsWith('.webp')
    ? url.replace(/\.webp$/, '-thumb.webp')
    : url;
}

export const primaryPhoto = (cat: { photos: { photo_url: string; is_primary: boolean }[] }) =>
  cat.photos.find((item) => item.is_primary)?.photo_url ?? cat.photos[0]?.photo_url;

/**
 * Foto berasal dari penyedia luar dan bisa mati sewaktu-waktu. Sekali gagal,
 * gambar diganti ilustrasi lokal supaya kartu tidak menampilkan ikon rusak.
 */
export const onPhotoError = (event: { currentTarget: HTMLImageElement }) => {
  const image = event.currentTarget;
  if (image.dataset.fallback === '1') return;
  image.dataset.fallback = '1';
  image.src = '/illustrations/maya.webp';
};

/**
 * Foto dari Unsplash dan Cloudinary dikirim di resolusi asli (sekitar 2 MB).
 * Keduanya menerima parameter ukuran di URL, jadi browser cukup mengunduh
 * versi selebar tempat foto itu tampil.
 */
export function sizedPhoto(url: string | undefined, width: number): string {
  if (!url) return '';
  try {
    const parsed = new URL(url, window.location.origin);
    if (parsed.hostname === 'images.unsplash.com') {
      parsed.searchParams.set('w', String(width));
      parsed.searchParams.set('auto', 'format');
      parsed.searchParams.set('q', '70');
      parsed.searchParams.set('fit', 'crop');
      return parsed.toString();
    }
    if (parsed.hostname === 'res.cloudinary.com' && parsed.pathname.includes('/upload/')) {
      const [head, tail] = parsed.pathname.split('/upload/');
      if (/^(f_|q_|w_|c_)/.test(tail)) return url;
      parsed.pathname = `${head}/upload/f_auto,q_auto,w_${width},c_limit/${tail}`;
      return parsed.toString();
    }
  } catch {
    return url;
  }
  return url;
}

/** Pasangan atribut untuk foto yang memudar masuk setelah termuat. */
export const fadeIn = {
  className: 'photo-fade',
  onLoad: (event: { currentTarget: HTMLImageElement }) => {
    event.currentTarget.dataset.loaded = '';
  },
};
