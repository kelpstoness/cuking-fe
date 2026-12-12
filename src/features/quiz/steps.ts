import type { UserPreferencePayload } from '@/types/domain';

export interface QuizStep {
  key: keyof UserPreferencePayload;
  question: string;
  helper?: string;
  options: string[];
  multi?: boolean;
}

export const quizSteps: QuizStep[] = [
  {
    key: 'living_condition',
    question: 'Tinggal di mana?',
    options: [
      'Rumah sendiri',
      'Rumah orang tua',
      'Kos atau apartemen kecil',
      'Kontrak, bisa pindah',
    ],
  },
  {
    key: 'allergy_status',
    question: 'Ada yang alergi kucing di rumah?',
    options: ['Tidak ada yang alergi', 'Ada, tapi ringan', 'Ada, cukup berat'],
  },
  {
    key: 'family_permission',
    question: 'Penghuni rumah sudah setuju?',
    options: ['Sudah dapat izin', 'Masih diskusi', 'Belum dibicarakan'],
  },
  {
    key: 'daily_free_time',
    question: 'Dalam sehari, berapa lama waktu luangmu di rumah?',
    options: ['Kurang dari 2 jam', '2 sampai 4 jam', 'Lebih dari 4 jam'],
  },
  {
    key: 'cat_experience',
    question: 'Pernah pelihara kucing?',
    options: ['Belum pernah', 'Pernah dengan kucing keluarga', 'Pernah merawat sendiri'],
  },
  {
    key: 'preferred_traits',
    question: 'Sifat seperti apa yang kamu cari?',
    helper: 'Boleh pilih lebih dari satu.',
    options: ['Ramah', 'Manja', 'Kalem', 'Pemalu', 'Suka Bermain', 'Soliter', 'Vokal', 'Rakus'],
    multi: true,
  },
];
