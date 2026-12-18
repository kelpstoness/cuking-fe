/** Nilai harus sama persis dengan cuking-be (adoption.validation.js): satu huruf beda jadi "Lainnya". */
export const OCCUPATIONS = [
  'Karyawan Swasta',
  'Pegawai Negeri Sipil (PNS / ASN)',
  'TNI / Polri',
  'Karyawan BUMN / BUMD',
  'Wiraswasta / Pengusaha / Pemilik Usaha',
  'Profesional (Dokter, Pengacara, Akuntan, Konsultan, dll.)',
  'Pensiunan',
  'Pelajar / Mahasiswa',
  'Pekerja Lepas (Freelancer)',
  'Ibu Rumah Tangga (IRT)',
  'Belum / Tidak Bekerja',
] as const;

export const ADOPTION_REASONS = [
  { value: 'Suka kucing', label: 'Saya memang suka kucing' },
  { value: 'Teman keluarga', label: 'Jadi teman untuk keluarga di rumah' },
  { value: 'Menambah koleksi', label: 'Menambah koleksi kucing' },
] as const;

export const OTHER = 'Lainnya';

/** Nilai dari server, kalimatnya dari sini. Alasan baru di server tampil apa adanya. */
export const reasonOptions = (
  values: string[] = ADOPTION_REASONS.map((item) => item.value),
): { value: string; label: string }[] => {
  const known = ADOPTION_REASONS.filter((item) => values.includes(item.value));
  const added = values.filter((value) => !ADOPTION_REASONS.some((item) => item.value === value));
  return [...known, ...added.map((value) => ({ value, label: value }))];
};
