import type { UserPreferencePayload } from '@/types/domain';

export interface QuizOption {
  /** Nilai yang dikirim ke cuking-be. */
  value: string;
  /** Yang dibaca pengunjung. */
  label: string;
}

export type QuizAnswers = Record<string, string[]>;

/** Ubah jawaban layar menjadi payload yang diterima cuking-be. */
export function toPreferencePayload(answers: QuizAnswers): UserPreferencePayload {
  const one = (key: string) => answers[key]?.[0] ?? '';
  return {
    housing_type: one('housing_type') as UserPreferencePayload['housing_type'],
    care_location: (answers.care_location ?? []) as UserPreferencePayload['care_location'],
    existing_cat_count: one('existing_cat_count') as UserPreferencePayload['existing_cat_count'],
    has_children: one('has_children') === 'Ya' ? 1 : 0,
    cat_experience: one('cat_experience') === 'Ya' ? 1 : 0,
    daily_alone_hours: one('daily_alone_hours') as UserPreferencePayload['daily_alone_hours'],
    pref_friendly: Number(one('pref_friendly') || 3) as UserPreferencePayload['pref_friendly'],
    pref_energy: one('pref_energy') === 'Aktif' ? 2 : 1,
    pref_gender: (one('pref_gender') || 'Tidak Ada') as UserPreferencePayload['pref_gender'],
    pref_age: (one('pref_age') || 'Tidak Ada') as UserPreferencePayload['pref_age'],
  };
}

/**
 * Kebalikan toPreferencePayload: jawaban tersimpan dipakai sebagai isian awal
 * saat pengguna mengubah jawaban, supaya tidak mengulang sepuluh pertanyaan dari nol.
 */
export function fromPreferences(
  p: Partial<Record<keyof UserPreferencePayload, unknown>>,
): QuizAnswers {
  const text = (value: unknown) => (value === null || value === undefined ? [] : [String(value)]);
  const yes = (value: unknown) =>
    value === null || value === undefined
      ? []
      : [value === 1 || value === true || value === '1' ? 'Ya' : 'Tidak'];
  const care = Array.isArray(p.care_location)
    ? p.care_location.map(String)
    : String(p.care_location ?? '')
        .split(/[;,]/)
        .map((area) => area.trim())
        .filter(Boolean);
  return {
    housing_type: text(p.housing_type),
    care_location: care,
    existing_cat_count: text(p.existing_cat_count),
    has_children: yes(p.has_children),
    cat_experience: yes(p.cat_experience),
    daily_alone_hours: text(p.daily_alone_hours),
    pref_friendly: text(p.pref_friendly),
    pref_energy:
      p.pref_energy === undefined || p.pref_energy === null
        ? []
        : [Number(p.pref_energy) === 2 ? 'Aktif' : 'Tenang'],
    pref_gender: text(p.pref_gender),
    pref_age: text(p.pref_age),
  };
}

export interface QuizStep {
  key: string;
  question: string;
  helper?: string;
  options: QuizOption[];
  multi?: boolean;
}

/** Sepuluh pertanyaan mengikuti schema preferensi cuking-be (POST /adoptions/preferences). */
export const quizSteps: QuizStep[] = [
  {
    key: 'housing_type',
    question: 'Tinggal di rumah seperti apa?',
    options: [
      { value: 'Rumah tapak', label: 'Rumah tapak' },
      { value: 'Apartemen', label: 'Apartemen' },
      { value: 'Kontrakan', label: 'Kontrakan' },
      { value: 'Kost', label: 'Kost' },
    ],
  },
  {
    key: 'care_location',
    question: 'Kucing nanti dirawat di area mana?',
    helper: 'Boleh pilih lebih dari satu.',
    multi: true,
    options: [
      { value: 'Indoor', label: 'Di dalam rumah' },
      { value: 'Semi-Outdoor', label: 'Semi luar' },
      { value: 'Outdoor', label: 'Luar rumah' },
    ],
  },
  {
    key: 'existing_cat_count',
    question: 'Sudah ada kucing lain di rumah?',
    options: [
      { value: '0', label: 'Belum ada' },
      { value: '1-2', label: '1 sampai 2' },
      { value: '3-5', label: '3 sampai 5' },
      { value: '>5', label: 'Lebih dari 5' },
    ],
  },
  {
    key: 'has_children',
    question: 'Ada anak kecil di rumah?',
    options: [
      { value: 'Tidak', label: 'Tidak ada' },
      { value: 'Ya', label: 'Ada' },
    ],
  },
  {
    key: 'cat_experience',
    question: 'Pernah merawat kucing sendiri?',
    options: [
      { value: 'Tidak', label: 'Belum pernah' },
      { value: 'Ya', label: 'Sudah pernah' },
    ],
  },
  {
    key: 'daily_alone_hours',
    question: 'Rumah kosong berapa jam tiap hari?',
    helper: 'Hitung saat tidak ada orang sama sekali.',
    options: [
      { value: '0-4', label: '0 sampai 4 jam' },
      { value: '5-8', label: '5 sampai 8 jam' },
      { value: '>8', label: 'Lebih dari 8 jam' },
    ],
  },
  {
    key: 'pref_friendly',
    question: 'Seberapa ramah kucing yang kamu cari?',
    options: [
      { value: '1', label: '1, suka menyendiri' },
      { value: '2', label: '2, agak pemalu' },
      { value: '3', label: '3, biasa saja' },
      { value: '4', label: '4, ramah' },
      { value: '5', label: '5, sangat ramah' },
    ],
  },
  {
    key: 'pref_energy',
    question: 'Energi kucing yang kamu cari?',
    options: [
      { value: 'Tenang', label: 'Tenang, banyak tidur' },
      { value: 'Aktif', label: 'Aktif, suka bermain' },
    ],
  },
  {
    key: 'pref_gender',
    question: 'Jenis kelamin yang kamu cari?',
    options: [
      { value: 'Jantan', label: 'Jantan' },
      { value: 'Betina', label: 'Betina' },
      { value: 'Tidak Ada', label: 'Bebas' },
    ],
  },
  {
    key: 'pref_age',
    question: 'Umur yang kamu cari?',
    options: [
      { value: 'Kitten', label: 'Anak kucing' },
      { value: 'Remaja', label: 'Remaja' },
      { value: 'Dewasa', label: 'Dewasa' },
      { value: 'Tidak Ada', label: 'Bebas' },
    ],
  },
];
