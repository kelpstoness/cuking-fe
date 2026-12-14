import { openingSpec } from '@/lib/openingHours';
import type { Article, SiteSettings } from '@/types/domain';

export const SITE_URL = (
  (import.meta.env.VITE_SITE_URL as string | undefined) ?? 'https://bilikkucing.com'
).replace(/\/$/, '');

const absolute = (url: string) => (url.startsWith('http') ? url : `${SITE_URL}${url}`);

const publisher = {
  '@type': 'Organization',
  name: 'Bilik Kucing',
  url: SITE_URL,
  logo: { '@type': 'ImageObject', url: `${SITE_URL}/brand/favicon-192.png` },
};

/** Profil kafe untuk Google: alamat, jam buka, kontak, dan menu. */
export function cafeSchema(settings: SiteSettings) {
  const hours = openingSpec(settings.opening_hours);
  const instagram = settings.instagram_handle?.replace(/^@/, '').trim();
  return {
    '@context': 'https://schema.org',
    '@type': 'CafeOrCoffeeShop',
    '@id': `${SITE_URL}/#kafe`,
    name: 'Bilik Kucing',
    alternateName: settings.cafe_name,
    description: settings.default_meta_description ?? undefined,
    url: SITE_URL,
    image: `${SITE_URL}/brand/og-beranda.jpg`,
    logo: `${SITE_URL}/brand/favicon-192.png`,
    telephone: `+${settings.whatsapp_number.replace(/\D/g, '')}`,
    email: settings.email_contact ?? undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings.address,
      addressLocality: 'Depok',
      addressRegion: 'Jawa Barat',
      postalCode: '16425',
      addressCountry: 'ID',
    },
    openingHoursSpecification: hours ? [hours] : undefined,
    hasMenu: `${SITE_URL}/menu`,
    servesCuisine: ['Kopi', 'Minuman', 'Makanan ringan'],
    sameAs: instagram ? [`https://www.instagram.com/${instagram}/`] : undefined,
  };
}

export function articleSchema(article: Article) {
  const url = `${SITE_URL}/artikel/${article.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    mainEntityOfPage: url,
    headline: article.meta_title ?? article.title,
    description: article.meta_description ?? article.excerpt ?? undefined,
    image: article.cover_image_url ? [absolute(article.cover_image_url)] : undefined,
    datePublished: article.published_at ?? article.created_at,
    dateModified: article.updated_at,
    inLanguage: 'id-ID',
    author: publisher,
    publisher,
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

export function faqSchema(items: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}
