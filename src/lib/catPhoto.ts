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
