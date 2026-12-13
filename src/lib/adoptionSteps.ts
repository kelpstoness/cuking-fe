import {
  CatIcon,
  ChatsCircleIcon,
  ClipboardTextIcon,
  HouseLineIcon,
  PaperPlaneTiltIcon,
} from '@phosphor-icons/react';

/**
 * Satu sumber alur adopsi. Ditampilkan di halaman tentang, dan halaman lain
 * cukup menautkan ke /tentang#alur supaya tidak ada dua versi proses.
 */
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
    isi: 'Status pengajuan bisa kamu pantau di halaman akun.',
  },
  {
    judul: 'Ngobrol dan ketemu',
    Icon: ChatsCircleIcon,
    isi: 'Pengelola menghubungi lewat WhatsApp untuk mengatur jadwal bertemu.',
  },
];
