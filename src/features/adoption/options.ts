/**
 * Nilai di sini harus sama persis dengan konstanta di cuking-be
 * (src/validations/adoption.validation.js). Penilai risiko di sana mencocokkan
 * teksnya apa adanya: satu huruf beda membuat jawaban dianggap "Lainnya".
 */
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
