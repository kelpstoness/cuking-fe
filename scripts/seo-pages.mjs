/**
 * Menulis HTML per rute publik dari data API. Jalan saat build atau dari server
 * kalau SITEMAP_API_URL diisi; DIST_DIR mengarahkan keluarannya.
 */
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { catPath } from './catPath.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const api = process.env.SITEMAP_API_URL?.replace(/\/$/, '');
const site = (process.env.VITE_SITE_URL ?? 'https://bilikkucing.com').replace(/\/$/, '');
const dist = process.env.DIST_DIR ?? join(here, '..', 'dist');
const pages = JSON.parse(await readFile(join(here, '..', 'src', 'seo', 'pages.json'), 'utf8'));

if (!api) {
  console.log('seo-pages: SITEMAP_API_URL kosong, dilewati.');
  process.exit(0);
}

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Isi artikel dari panel admin berupa HTML. Hanya teksnya yang dipakai. */
const plainParagraphs = (html) =>
  String(html ?? '')
    .replace(/<\s*(script|style)[^>]*>[\s\S]*?<\/\s*\1\s*>/gi, '')
    .replace(/<\s*(br|\/p|\/h\d|\/li|\/blockquote)\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

const clip = (text, max = 158) => {
  const value = String(text ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  return value.length <= max ? value : `${value.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
};

const absolute = (url) => (!url ? null : url.startsWith('http') ? url : `${site}${url}`);

/** Foto Unsplash dan Cloudinary diminta 1200 px, ukuran yang disarankan untuk kartu berbagi. */
const shareImage = (url) => {
  const full = absolute(url);
  if (!full) return `${site}/brand/og-beranda.jpg`;
  try {
    const parsed = new URL(full);
    if (parsed.hostname === 'images.unsplash.com') {
      parsed.searchParams.set('w', '1200');
      parsed.searchParams.set('q', '75');
      parsed.searchParams.set('auto', 'format');
      parsed.searchParams.set('fit', 'crop');
      return parsed.href;
    }
    if (parsed.hostname === 'res.cloudinary.com' && !/\/upload\/[a-z]_/.test(parsed.pathname)) {
      return full.replace('/upload/', '/upload/f_auto,q_auto,w_1200,c_limit/');
    }
  } catch {
    return `${site}/brand/og-beranda.jpg`;
  }
  return full;
};

const fetchJson = async (path) => {
  const response = await fetch(`${api}${path}`, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`${path} membalas ${response.status}`);
  return (await response.json()).data;
};

const ld = (id, data) =>
  `<script type="application/ld+json" data-ld="${id}">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

const breadcrumb = (items) =>
  ld('remah', {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: `${site}${path}`,
    })),
  });

function render(
  template,
  {
    path,
    title,
    description,
    image,
    type = 'website',
    jsonLd = [],
    body,
    fallback = false,
    noindex = false,
  },
) {
  const url = `${site}${path}`;
  const head = [
    `<title>${esc(title)}</title>`,
    noindex ? `<meta name="robots" content="noindex, follow" />` : '',
    `<meta name="description" content="${esc(description)}" />`,
    // index.html juga dipakai alamat lain yang belum punya HTML sendiri, jadi
    // tidak boleh mengklaim canonical beranda untuk semuanya.
    fallback ? '' : `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:site_name" content="Bilik Kucing" />`,
    `<meta property="og:locale" content="id_ID" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    fallback ? '' : `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    ...jsonLd,
  ]
    .filter(Boolean)
    .join('\n    ');

  return (
    template
      // Tag bawaan index.html dibuang dulu supaya tidak ada judul atau gambar ganda.
      .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
      .replace(
        /<meta\s+(name|property)="(description|robots|og:[^"]+|twitter:[^"]+)"[\s\S]*?\/>\s*/gi,
        '',
      )
      .replace('</head>', `    ${head}\n  </head>`)
      // React mengganti isi #root saat halaman jalan. Sebelum itu, dan bagi
      // crawler tanpa JavaScript, isi intinya sudah terbaca.
      .replace('<div id="root"></div>', `<div id="root">${body ?? ''}</div>`)
  );
}

const section = (heading, inner) =>
  `<main class="wrap pt-10 pb-20"><h1 class="text-4xl text-ink">${esc(heading)}</h1>${inner}</main>`;
const para = (text) => `<p class="mt-4 leading-relaxed text-body">${esc(text)}</p>`;
const links = (items) =>
  `<ul class="mt-6 grid gap-2">${items.map(([href, label]) => `<li><a href="${esc(href)}">${esc(label)}</a></li>`).join('')}</ul>`;

async function writePage(path, html) {
  const dir =
    path === '/' || !path.startsWith('/') ? dist : join(dist, ...path.split('/').filter(Boolean));
  await mkdir(dir, { recursive: true });
  const file = path.startsWith('/') ? join(dir, 'index.html') : join(dist, path);
  // Ditulis ke berkas sementara lalu diganti, supaya pengunjung tidak pernah
  // mendapat berkas yang setengah tertulis saat skrip jalan di server.
  await writeFile(`${file}.tmp`, html);
  await rename(`${file}.tmp`, file);
}

try {
  const template = await readFile(join(dist, '.spa.html'), 'utf8').catch(async () => {
    // Salinan asli index.html disimpan sekali, karena index.html sendiri
    // ditimpa versi beranda dan dipakai lagi saat skrip dijalankan ulang.
    const original = await readFile(join(dist, 'index.html'), 'utf8');
    await writeFile(join(dist, '.spa.html'), original);
    return original;
  });

  const [settings, cats, articles] = await Promise.all([
    fetchJson('/site-settings'),
    fetchJson('/cats?limit=100'),
    fetchJson('/articles?limit=100'),
  ]);
  const catList = Array.isArray(cats) ? cats : [];
  const published = (Array.isArray(articles) ? articles : []).filter(
    (row) => row.slug && row.status !== 'Draft',
  );
  const instagram = settings?.instagram_handle?.replace(/^@/, '').trim();

  const cafe = ld('kafe', {
    '@context': 'https://schema.org',
    '@type': 'CafeOrCoffeeShop',
    '@id': `${site}/#kafe`,
    name: 'Bilik Kucing',
    alternateName: settings?.cafe_name,
    url: site,
    image: `${site}/brand/og-beranda.jpg`,
    telephone: settings?.whatsapp_number
      ? `+${String(settings.whatsapp_number).replace(/\D/g, '')}`
      : undefined,
    email: settings?.email_contact ?? undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings?.address,
      addressLocality: 'Depok',
      addressRegion: 'Jawa Barat',
      postalCode: '16425',
      addressCountry: 'ID',
    },
    hasMenu: `${site}/menu`,
    sameAs: instagram ? [`https://www.instagram.com/${instagram}/`] : undefined,
  });

  const out = [];
  const meta = (path) => pages[path];
  const og = `${site}/brand/og-beranda.jpg`;

  // Beranda (index.html) memakai canonical sendiri. Alamat lain yang tidak punya
  // HTML sendiri dilayani spa.html tanpa canonical, asalkan server memakai
  // `try_files $uri $uri/index.html /spa.html`.
  out.push([
    '/',
    render(template, { path: '/', ...meta('/'), image: og, jsonLd: [cafe], body: '' }),
  ]);
  out.push([
    'spa.html',
    render(template, { path: '/', ...meta('/'), image: og, body: '', fallback: true }),
  ]);

  out.push([
    '/adopsi',
    render(template, {
      path: '/adopsi',
      ...meta('/adopsi'),
      image: og,
      jsonLd: [
        breadcrumb([
          ['Beranda', '/'],
          ['Adopsi', '/adopsi'],
        ]),
      ],
      body: section(
        meta('/adopsi').heading,
        para(meta('/adopsi').description) +
          links(
            catList.map((cat) => [
              catPath(cat),
              `${cat.name}, ${cat.gender} ${cat.age_category}, ${cat.status}`,
            ]),
          ),
      ),
    }),
  ]);

  for (const path of ['/menu', '/tentang', '/reservasi', '/syarat-ketentuan', '/kebijakan-privasi']) {
    out.push([
      path,
      render(template, {
        path,
        ...meta(path),
        image: og,
        jsonLd: path === '/tentang' ? [cafe] : [],
        body: section(meta(path).heading, para(meta(path).description)),
      }),
    ]);
  }

  out.push([
    '/artikel',
    render(template, {
      path: '/artikel',
      ...meta('/artikel'),
      image: og,
      jsonLd: [
        breadcrumb([
          ['Beranda', '/'],
          ['Artikel', '/artikel'],
        ]),
      ],
      body: section(
        meta('/artikel').heading,
        para(meta('/artikel').description) +
          links(
            published
              .filter((row) => !row.is_noindex)
              .map((row) => [`/artikel/${row.slug}`, row.title]),
          ),
      ),
    }),
  ]);

  for (const cat of catList) {
    const path = catPath(cat);
    const adoptable = cat.status === 'Tersedia';
    const gender = String(cat.gender ?? '').toLowerCase();
    const title = adoptable
      ? `${cat.name}, kucing ${gender} siap adopsi di Depok | Bilik Kucing`
      : `${cat.name}, kucing di Bilik Kucing Depok`;
    const description = clip(
      `${cat.name}, ${gender} ${String(cat.age_category ?? '').toLowerCase()}, status ${String(cat.status ?? '').toLowerCase()} di Bilik Kucing, kafe kucing di Kukusan, Beji, Depok. ${cat.story ?? ''}`,
    );
    out.push([
      path,
      render(template, {
        path,
        title,
        description,
        image: shareImage(cat.photo_url),
        jsonLd: [
          breadcrumb([
            ['Beranda', '/'],
            ['Adopsi', '/adopsi'],
            [cat.name, path],
          ]),
        ],
        body: section(
          cat.name,
          para(`${cat.gender}, ${cat.age_category}. Status: ${cat.status}.`) +
            plainParagraphs(cat.story).map(para).join('') +
            (cat.care_needs ? para(`Kebutuhan perawatan: ${cat.care_needs}`) : ''),
        ),
      }),
    ]);
    // Tautan lama memakai UUID. Isinya sama, canonical-nya ke alamat baru.
    const legacy = `/adopsi/${cat.id}`;
    if (legacy !== path) out.push([legacy, out[out.length - 1][1]]);
  }

  for (const row of published) {
    const path = `/artikel/${row.slug}`;
    const cover = row.cover_image_url ?? (Array.isArray(row.image_urls) ? row.image_urls[0] : null);
    const paragraphs = plainParagraphs(row.content);
    const description = clip(row.meta_description || row.excerpt || paragraphs[0]);
    const title = row.meta_title || `${row.title} | Bilik Kucing`;
    const author = { '@type': 'Organization', name: 'Bilik Kucing', url: site };
    out.push([
      path,
      render(template, {
        path,
        title,
        description,
        type: 'article',
        noindex: Boolean(row.is_noindex),
        image: shareImage(cover),
        jsonLd: [
          ld('artikel', {
            '@context': 'https://schema.org',
            '@type': 'Article',
            mainEntityOfPage: `${site}${path}`,
            headline: row.title,
            description,
            image: cover ? [shareImage(cover)] : undefined,
            datePublished: row.published_at ?? row.created_at,
            dateModified: row.updated_at,
            inLanguage: 'id-ID',
            author,
            publisher: author,
          }),
          breadcrumb([
            ['Beranda', '/'],
            ['Artikel', '/artikel'],
            [row.title, path],
          ]),
        ],
        body: section(row.title, paragraphs.map(para).join('')),
      }),
    ]);
  }

  for (const [path, html] of out) await writePage(path, html);
  console.log(`seo-pages: ${out.length} halaman ditulis.`);
} catch (error) {
  // Build tetap jalan. Situs memakai index.html biasa seperti sebelumnya.
  console.warn(`seo-pages: dilewati (${error.message}).`);
}
