// Salinan src/lib/catPath.ts untuk skrip Node. Ubah keduanya bersamaan.

export function nameSlug(name) {
  return String(name ?? '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/, '');
}

export function catPath(cat) {
  if (!cat.cat_code) return `/kucing/${cat.id}`;
  const slug = nameSlug(cat.name);
  const code = String(cat.cat_code).toLowerCase();
  return `/kucing/${slug ? `${slug}-${code}` : code}`;
}
