const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

/** Dicek sebelum dikirim supaya admin tahu berkas mana yang salah, bukan hanya "gagal menyimpan". */
export function imageProblem(file: File, maxMb: number): string | null {
  if (!ALLOWED.includes(file.type)) return `${file.name} bukan JPG, PNG, atau WebP.`;
  if (file.size > maxMb * 1024 * 1024) return `${file.name} lebih besar dari ${maxMb} MB.`;
  return null;
}
