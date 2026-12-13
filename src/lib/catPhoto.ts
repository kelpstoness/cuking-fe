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
