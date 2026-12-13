export const rupiah = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);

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

export const scoreLabel = (score: number) => {
  if (score >= 85) return 'Sangat cocok';
  if (score >= 70) return 'Cocok';
  if (score >= 55) return 'Cukup cocok';
  return 'Perlu dipertimbangkan';
};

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

/**
 * Kolom DATE dari cuking-be bisa datang sebagai "2026-12-14" atau sebagai ISO
 * ("2026-12-13T17:00:00.000Z" kalau server memakai WIB). Memotong 10 karakter
 * pertama dari ISO itu menggeser tanggal sehari, jadi tanggalnya dibaca di WIB.
 */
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

/**
 * Pakai tautan Maps dari pengaturan kalau isinya menunjuk ke tempat tertentu.
 * Tautan umum seperti "https://maps.google.com" diabaikan dan diganti pencarian alamat.
 */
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
