import { useEffect } from 'react';

const SITE_URL = (
  (import.meta.env.VITE_SITE_URL as string | undefined) ?? 'https://bilikkucing.com'
).replace(/\/$/, '');
const OG_IMAGE = `${SITE_URL}/brand/og-beranda.jpg`;

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function removeMeta(attr: 'name' | 'property', key: string) {
  document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)?.remove();
}

function upsertLink(rel: string, href: string) {
  let tag = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!tag) {
    tag = document.createElement('link');
    tag.setAttribute('rel', rel);
    document.head.appendChild(tag);
  }
  tag.setAttribute('href', href);
}

/**
 * Judul, deskripsi, dan tag berbagi. Tanpa ini, tautan yang dikirim lewat
 * WhatsApp tampil sebagai teks polos tanpa gambar dan tanpa judul.
 *
 * `index: false` dipakai halaman akun, formulir, dan halaman 404. Halaman itu
 * tidak perlu muncul di mesin pencari.
 */
export function usePageMeta(
  title: string,
  description?: string,
  options: {
    image?: string | null;
    path?: string;
    index?: boolean;
    type?: 'website' | 'article';
  } = {},
) {
  // Path diambil dari URL kalau tidak diberikan, supaya canonical halaman lain
  // tidak menunjuk ke beranda.
  const { path = window.location.pathname, index = true, type = 'website' } = options;
  // Gambar relatif dijadikan alamat lengkap, karena WhatsApp dan Facebook
  // tidak membaca gambar dengan alamat relatif.
  const image = options.image
    ? options.image.startsWith('http')
      ? options.image
      : `${SITE_URL}${options.image}`
    : OG_IMAGE;

  useEffect(() => {
    document.title = title;

    const url = `${SITE_URL}${path}`;
    upsertMeta('name', 'robots', index ? 'index, follow' : 'noindex, nofollow');
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:site_name', 'Bilik Kucing');
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:url', url);
    upsertMeta('property', 'og:image', image);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:image', image);
    upsertLink('canonical', url);

    if (description) {
      upsertMeta('name', 'description', description);
      upsertMeta('property', 'og:description', description);
      upsertMeta('name', 'twitter:description', description);
    } else {
      // Deskripsi halaman sebelumnya tidak boleh tertinggal saat pindah ke
      // halaman yang belum punya deskripsi sendiri.
      removeMeta('name', 'description');
      removeMeta('property', 'og:description');
      removeMeta('name', 'twitter:description');
    }
  }, [title, description, image, path, index, type]);
}

/** Panel admin tidak perlu diindeks. */
export function useNoIndex() {
  useEffect(() => {
    upsertMeta('name', 'robots', 'noindex, nofollow');
    return () => {
      const tag = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
      if (tag?.getAttribute('content') === 'noindex, nofollow') tag.remove();
    };
  }, []);
}
