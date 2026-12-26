/**
 * Menulis sitemap.xml dari data API kalau SITEMAP_API_URL diisi. DIST_DIR mengarahkan
 * keluarannya, sama seperti seo-pages.mjs, supaya cron di server bisa menulis langsung
 * ke folder yang disajikan. Kalau API gagal, sitemap yang sudah ada tetap dipakai.
 */
import { rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { catPath } from './catPath.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const dist = process.env.DIST_DIR ?? join(here, '..', 'dist');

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
    ...['/', '/adopsi', '/menu', '/artikel', '/tentang', '/reservasi', '/syarat-ketentuan', '/kebijakan-privasi'].map((path) => ({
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
  // Tulis ke file sementara lalu ganti nama, supaya Google tidak pernah membaca sitemap setengah jadi.
  const target = join(dist, 'sitemap.xml');
  await writeFile(`${target}.tmp`, xml);
  await rename(`${target}.tmp`, target);
  console.log(`sitemap: ${urls.length} URL ditulis.`);
} catch (error) {
  console.warn(`sitemap: gagal mengambil data (${error.message}), memakai sitemap statis.`);
}
