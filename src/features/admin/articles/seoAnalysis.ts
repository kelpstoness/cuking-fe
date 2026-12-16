/**
 * Daftar cek SEO untuk editor artikel. Hasilnya panduan, bukan syarat simpan:
 * artikel tetap bisa disimpan walau ada butir yang belum terpenuhi.
 */

export interface SeoDraft {
  title: string;
  slug: string;
  excerpt: string;
  metaTitle: string;
  metaDescription: string;
  content: string;
  hasCover: boolean;
  keyword: string;
}

export interface OtherArticle {
  id: string;
  meta_title: string | null;
  meta_description: string | null;
}

export interface SeoCheck {
  id: string;
  ok: boolean;
  label: string;
  /** Satu kalimat cara memperbaikinya. Kosong kalau sudah terpenuhi. */
  fix: string;
}

/** Batas panduan tampilan di hasil Google. Batas keras backend: 200 dan 300 karakter. */
export const META_TITLE_GUIDE = 60;
export const META_DESCRIPTION_GUIDE = 155;
export const MIN_WORDS = 300;

/** Sama dengan generateSlug di cuking-be, supaya pratinjau alamat cocok dengan hasil server. */
export function backendSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

const normalize = (value: string) =>
  value.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

const contains = (haystack: string, keyword: string) =>
  Boolean(keyword) && normalize(haystack).includes(normalize(keyword));

export function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function isInternal(href: string): boolean {
  if (href.startsWith('/')) return !href.startsWith('//');
  try {
    const url = new URL(href);
    return url.hostname === window.location.hostname || url.hostname.endsWith('bilikkucing.com');
  } catch {
    return false;
  }
}

export function analyzeArticleSeo(draft: SeoDraft, others: OtherArticle[] = []): SeoCheck[] {
  const doc = new DOMParser().parseFromString(draft.content || '', 'text/html');
  const text = doc.body.textContent ?? '';
  const words = countWords(text);
  const firstParagraph =
    Array.from(doc.body.querySelectorAll('p'))
      .map((p) => p.textContent ?? '')
      .find((value) => value.trim().length > 0) ?? '';
  const headings = Array.from(doc.body.querySelectorAll('h2, h3'));
  const subheadingText = headings.map((h) => h.textContent ?? '').join(' ');
  const firstHeading = headings[0]?.tagName;
  const links = Array.from(doc.body.querySelectorAll('a[href]')).map(
    (a) => a.getAttribute('href') ?? '',
  );
  const images = Array.from(doc.body.querySelectorAll('img'));
  const keyword = draft.keyword.trim();
  const metaTitle = draft.metaTitle.trim() || draft.title.trim();
  const metaDescription = draft.metaDescription.trim() || draft.excerpt.trim();
  const slug = draft.slug.trim() || backendSlug(draft.title);

  const checks: SeoCheck[] = [];
  const add = (id: string, ok: boolean, label: string, fix: string) =>
    checks.push({ id, ok, label, fix: ok ? '' : fix });

  if (keyword) {
    add(
      'kw-title',
      contains(draft.title, keyword),
      'Kata kunci ada di judul',
      'Masukkan kata kunci ke judul, sebaiknya di bagian awal.',
    );
    add(
      'kw-slug',
      slug.includes(backendSlug(keyword)),
      'Kata kunci ada di alamat artikel',
      'Ubah alamat (slug) supaya memuat kata kunci. Setelah terbit, alamat tidak bisa diubah.',
    );
    add(
      'kw-description',
      contains(metaDescription, keyword),
      'Kata kunci ada di meta description',
      'Tulis ulang meta description dengan menyebut kata kunci sekali.',
    );
    add(
      'kw-intro',
      contains(firstParagraph, keyword),
      'Kata kunci ada di paragraf pertama',
      'Sebut kata kunci di paragraf pembuka supaya topiknya langsung jelas.',
    );
    add(
      'kw-heading',
      contains(subheadingText, keyword),
      'Kata kunci ada di minimal satu subjudul',
      'Pakai kata kunci, atau variasinya, di salah satu subjudul H2 atau H3.',
    );
  }

  add(
    'length',
    words >= MIN_WORDS,
    `Panjang isi ${words} kata (panduan minimal ${MIN_WORDS})`,
    'Tambahkan isi yang benar-benar berguna: langkah, contoh, atau pengalaman di kafe.',
  );
  add(
    'internal-link',
    links.some(isInternal),
    'Ada tautan ke halaman lain di situs',
    'Tautkan ke profil kucing, artikel lain, atau halaman reservasi.',
  );
  add(
    'heading-order',
    firstHeading !== 'H3',
    'Urutan subjudul rapi (H2 sebelum H3)',
    'Mulai bagian dengan H2; H3 dipakai untuk sub-bagian di bawah H2.',
  );
  add(
    'cover',
    draft.hasCover,
    'Gambar sampul terisi',
    'Pasang gambar sampul. Gambar ini tampil saat artikel dibagikan ke WhatsApp.',
  );
  add(
    'excerpt',
    draft.excerpt.trim().length > 0,
    'Cuplikan terisi',
    'Isi cuplikan satu sampai dua kalimat untuk daftar artikel.',
  );
  add(
    'meta-title-length',
    metaTitle.length > 0 && metaTitle.length <= META_TITLE_GUIDE,
    `Judul di Google ${metaTitle.length} karakter (panduan maksimal ${META_TITLE_GUIDE})`,
    'Persingkat meta title supaya tidak terpotong di hasil pencarian.',
  );
  add(
    'meta-description-length',
    metaDescription.length >= 70 && metaDescription.length <= META_DESCRIPTION_GUIDE,
    `Deskripsi di Google ${metaDescription.length} karakter (panduan 70 sampai ${META_DESCRIPTION_GUIDE})`,
    metaDescription.length < 70
      ? 'Tambahkan deskripsi yang merangkum isi artikel.'
      : 'Persingkat meta description supaya tidak terpotong.',
  );
  const duplicate = others.some(
    (other) =>
      (draft.metaTitle.trim() &&
        normalize(other.meta_title ?? '') === normalize(draft.metaTitle)) ||
      (draft.metaDescription.trim() &&
        normalize(other.meta_description ?? '') === normalize(draft.metaDescription)),
  );
  add(
    'unique-meta',
    !duplicate,
    'Meta title dan description tidak sama dengan artikel lain',
    'Tulis meta title dan description yang khas untuk artikel ini.',
  );
  if (images.length > 0) {
    add(
      'image-alt',
      images.every((img) => (img.getAttribute('alt') ?? '').trim().length > 0),
      'Semua gambar punya teks alt',
      'Klik gambar tanpa teks alt, lalu pilih "Teks alt" di toolbar.',
    );
  }
  return checks;
}
