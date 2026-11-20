export const rupiah = (value: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(
    value,
  );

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
