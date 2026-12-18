import type { LatestScreening } from '@/types/domain';

/**
 * Tiga rekomendasi yang ditandai di hasil screening, galeri, dan beranda.
 * Urutan server dipertahankan, tapi kucing yang sudah tidak tersedia sejak
 * screening turun ke belakang supaya tiga teratas masih bisa diajukan.
 */
export function topPicks(screening: LatestScreening | null | undefined) {
  const ranked = [...(screening?.result.recommendations ?? [])].sort(
    (a, b) => a.rank_order - b.rank_order,
  );
  return [
    ...ranked.filter((item) => item.cat.status === 'Tersedia'),
    ...ranked.filter((item) => item.cat.status !== 'Tersedia'),
  ].slice(0, 3);
}
