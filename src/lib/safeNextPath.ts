/**
 * Tujuan setelah masuk hanya boleh path internal. Tanpa ini, tautan
 * `/masuk?lanjut=https://situs-lain` bisa dipakai untuk mengalihkan pengguna
 * ke luar situs setelah mereka memasukkan kata sandi.
 */
export function safeNextPath(value: string | null, fallback: string) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return fallback;
  return value;
}
