const mascots: Record<string, string> = {
  'cat-tuna': '/illustrations/tuna.webp',
  'cat-loki': '/illustrations/loki.webp',
  'cat-boncil': '/illustrations/boncil.webp',
  'cat-merry': '/illustrations/merry.webp',
  'cat-dusty': '/illustrations/dusty.webp',
  'cat-maya': '/illustrations/maya.webp',
  'cat-micah': '/illustrations/micah.webp',
  'cat-petsy': '/illustrations/petsy.webp',
};

export const mascotFor = (catId: string) => mascots[catId] ?? '/illustrations/tuna.webp';
