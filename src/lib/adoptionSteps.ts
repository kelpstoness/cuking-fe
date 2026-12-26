import {
  CatIcon,
  ChatsCircleIcon,
  ClipboardTextIcon,
  HouseLineIcon,
  PaperPlaneTiltIcon,
} from '@phosphor-icons/react';

/** Satu sumber alur adopsi; halaman lain menautkan ke /adopsi#alur. */
export const adoptionSteps = [
  {
    judul: 'Lihat kucing',
    Icon: CatIcon,
    isi: 'Umur, sifat, dan status tiap kucing ada di galeri kucing.',
  },
  {
    judul: 'Cerita soal rumah',
    Icon: HouseLineIcon,
    isi: 'Sepuluh pertanyaan soal rumah, kebiasaan, dan kucing yang kamu cari.',
  },
  {
    judul: 'Kirim pengajuan',
    Icon: PaperPlaneTiltIcon,
    isi: 'Dari profil kucing. Masuk ke panel pengelola, bukan keputusan otomatis.',
  },
  {
    judul: 'Ditinjau pengelola',
    Icon: ClipboardTextIcon,
    isi: 'Pengelola menyeleksi kecocokan berdasarkan antrean pengajuan. Rata-rata waktu respons sekitar 2 minggu, dan statusnya bisa dipantau di akun.',
  },
  {
    judul: 'Wawancara dan bertemu',
    Icon: ChatsCircleIcon,
    isi: 'Pengelola menghubungi lewat WhatsApp untuk obrolan video dan jadwal kunjungan langsung di kafe.',
  },
];
