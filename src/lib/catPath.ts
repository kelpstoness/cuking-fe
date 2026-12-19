/**
 * Alamat profil kucing: /adopsi/{nama}-{kode}, contoh /adopsi/petsy-bk001.
 * Kucing dicari lewat kodenya saja, jadi alamat lama tetap jalan kalau nama kucing diganti.
 * Logika yang sama ada di scripts/catPath.mjs untuk sitemap dan HTML SEO; ubah keduanya bersamaan.
 */

const CODE_AT_END = /(?:^|-)(bk\d{3,8})$/i;

export function nameSlug(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/, '');
}

export function catPath(cat: { id: string; name: string; cat_code?: string | null }): string {
  if (!cat.cat_code) return `/adopsi/${cat.id}`;
  const slug = nameSlug(cat.name);
  const code = cat.cat_code.toLowerCase();
  return `/adopsi/${slug ? `${slug}-${code}` : code}`;
}

/** Bagian URL menjadi kunci pencarian: kode kucing (BK001) kalau ada di ujung, selain itu ID apa adanya. */
export function catKeyFromParam(param: string): string {
  const match = CODE_AT_END.exec(param);
  return match ? match[1].toUpperCase() : param;
}
