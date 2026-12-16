/**
 * Menulis dist/sitemap.xml dari data API kalau SITEMAP_API_URL diisi.
 * Kalau API gagal, sitemap statis dari public/ tetap dipakai.
 */
import { writeFile } from 'node:fs/promises';
import { catPath } from './catPath.mjs';

const api = process.env.SITEMAP_API_URL?.replace(/\/$/, '');
const site = (process.env.VITE_SITE_URL ?? 'https://bilikkucing.com').replace(/\/$/, '');

if (!api) {
  console.log('sitemap: SITEMAP_API_URL kosong, memakai sitemap statis.');
  process.exit(0);
}

const fetchList = async (path) => {
  const response = await fetch(`${api}${path}`, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`${path} membalas ${response.status}`);
  const payload = await response.json();
  return Array.isArray(payload.data) ? payload.data : [];
};

const day = (value) => (value ? String(value).slice(0, 10) : new Date().toISOString().slice(0, 10));
const escape = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;');

try {
  const [cats, articles] = await Promise.all([
    fetchList('/cats?limit=100'),
    fetchList('/articles?limit=100'),
  ]);
  const today = day();
  const urls = [
    ...['/', '/kucing', '/menu', '/artikel', '/tentang', '/reservasi'].map((path) => ({
      loc: path,
      lastmod: today,
    })),
    ...cats.map((cat) => ({ loc: catPath(cat), lastmod: day(cat.updated_at) })),
    ...articles
      // Artikel bertanda noindex tetap bisa dibuka lewat tautan, tapi tidak diajukan ke mesin pencari.
      .filter((article) => article.status !== 'Draft' && article.slug && !article.is_noindex)
      .map((article) => ({ loc: `/artikel/${article.slug}`, lastmod: day(article.updated_at) })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url>\n    <loc>${escape(site + url.loc)}</loc>\n    <lastmod>${url.lastmod}</lastmod>\n  </url>`).join('\n')}
</urlset>
`;
  await writeFile(new URL('../dist/sitemap.xml', import.meta.url), xml);
  console.log(`sitemap: ${urls.length} URL ditulis.`);
} catch (error) {
  console.warn(`sitemap: gagal mengambil data (${error.message}), memakai sitemap statis.`);
}
