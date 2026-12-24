// Angka dan masa simpan di sini adalah usulan awal. Pastikan pengelola Bilik Kucing
// menyetujuinya sebelum dianggap final, karena halaman legal mengikat kedua pihak.

export const LEGAL_EFFECTIVE_DATE = '24 Desember 2026';

export const RETENTION = {
  account: 'selama akun aktif. Akun bisa dihapus kapan saja atas permintaanmu.',
  reservation: 'satu tahun setelah tanggal kunjungan, untuk rekap kunjungan kafe.',
  adoption:
    'tetap disimpan sebagai catatan adopsi kucing, juga setelah akunmu dihapus. Setelah akun dihapus, catatan itu tidak lagi terhubung ke akunmu. Kamu bisa meminta catatan ini dihapus kalau pengajuannya tidak berlanjut ke adopsi.',
  feedback: 'sampai dihapus oleh pengelola atau atas permintaanmu.',
  chat: 'pertanyaan tidak disimpan di akunmu atau di basis data kami. Pesan hanya diteruskan ke penyedia model AI untuk membuat jawaban.',
  minAge: 18,
} as const;
