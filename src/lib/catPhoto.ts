/** Foto katalog 900 px terlalu berat untuk daftar 96 px; varian -thumb dipakai kalau ada. */
export function catPhotoThumb(url: string) {
  return url.startsWith('/media/cats/') && url.endsWith('.webp')
    ? url.replace(/\.webp$/, '-thumb.webp')
    : url;
}

export const primaryPhoto = (cat: { photos: { photo_url: string; is_primary: boolean }[] }) =>
  cat.photos.find((item) => item.is_primary)?.photo_url ?? cat.photos[0]?.photo_url;

/** Foto dari penyedia luar bisa mati; sekali gagal diganti ilustrasi lokal. */
export const onPhotoError = (event: { currentTarget: HTMLImageElement }) => {
  const image = event.currentTarget;
  if (image.dataset.fallback === '1') return;
  image.dataset.fallback = '1';
  image.src = '/illustrations/maya.webp';
};

/** Unsplash dan Cloudinary menerima parameter lebar, jadi browser cukup mengunduh versi yang tampil. */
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
