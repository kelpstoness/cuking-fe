export const rupiah = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);

/** Format angka bulat ke ribuan Indonesia untuk input harga, misalnya 35000 -> "35.000". */
export const formatRupiahInput = (value: number | null | undefined): string => {
  if (value === null || value === undefined || !Number.isFinite(value)) return '';
  const digits = String(Math.max(0, Math.trunc(value)));
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

/** Ambil angka bulat dari teks input rupiah ("Rp 35.000" -> 35000, "" -> null). */
export const parseRupiahInput = (raw: string): number | null => {
  const digits = raw.replace(/\D/g, '').slice(0, 12);
  if (!digits) return null;
  const normalized = digits.replace(/^0+(?=\d)/, '');
  return Number(normalized);
};

export const tanggal = (value: string | null) => {
  if (!value) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(value));
};

export const tanggalSingkat = (value: string | null) => {
  if (!value) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(value));
};

export const waLink = (number: string, message: string) =>
  `https://wa.me/${number.replace(/[^0-9]/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(message)}`;

export const toParagraphs = (content: string) =>
  content
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

/** Isi artikel dari cuking-be bisa HTML atau teks biasa. */
export const looksLikeHtml = (value: string) =>
  /<\s*(p|h[1-6]|ul|ol|li|br|strong|em|a|div|blockquote)\b/i.test(value);

/** YYYY-MM-DD menurut jam lokal. toISOString memakai UTC dan bisa mundur sehari. */
export const localDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const jakartaDay = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Jakarta',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Tanggal ISO dibaca di WIB; memotong 10 karakter pertama menggeser hari. */
export const dateOnly = (value: string) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value.slice(0, 10) : jakartaDay.format(parsed);
};

export const parseDateOnly = (value: string) => {
  const [year, month, day] = dateOnly(value).split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const hariTanggal = (value: string) =>
  new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parseDateOnly(value));

/** BE menyimpan "14:00" atau "14:00 WIB", situs menulisnya 14.00. */
export const jamSingkat = (value: string) => value.replace(/\s*wib$/i, '').replace(':', '.');

export const usia = (months: number | null) => {
  if (months == null) return '';
  if (months < 12) return `${months} bulan`;
  const years = months / 12;
  return `${Number.isInteger(years) ? years : years.toFixed(1).replace('.', ',')} tahun`;
};

export const nomorLokal = (value: string) =>
  value
    .replace(/[^0-9]/g, '')
    .replace(/^62/, '0')
    .replace(/(\d{4})(\d{4})(\d+)/, '$1 $2 $3');

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

/** Tautan Maps umum seperti "https://maps.google.com" diganti pencarian alamat. */
export const mapsLink = (place: {
  cafe_name: string;
  address: string;
  google_maps_url?: string | null;
}) => {
  const custom = place.google_maps_url?.trim();
  if (custom) {
    try {
      const url = new URL(custom);
      const specific =
        url.pathname.length > 1 || url.search.length > 1 || url.host === 'maps.app.goo.gl';
      if (url.protocol === 'https:' && specific) return url.href;
    } catch {
      // Isian bukan URL, jatuh ke pencarian alamat.
    }
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.cafe_name} ${place.address}`)}`;
};

/** URL embed iframe Google Maps dari tautan embed khusus atau alamat kafe. */
export const mapsEmbedUrl = (place: {
  cafe_name: string;
  address: string;
  google_maps_url?: string | null;
}): string | null => {
  const custom = place.google_maps_url?.trim();
  if (custom) {
    try {
      const url = new URL(custom);
      const isGoogleMaps =
        url.protocol === 'https:' &&
        /(^|\.)google\.(com|co\.id)$/i.test(url.hostname) &&
        url.pathname.startsWith('/maps/embed');
      if (isGoogleMaps) return url.href;
    } catch {
      // Bukan URL embed, lanjut pakai pencarian alamat.
    }
  }
  const query = [place.cafe_name?.trim(), place.address?.trim()].filter(Boolean).join(', ');
  if (!query) return null;
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
};
