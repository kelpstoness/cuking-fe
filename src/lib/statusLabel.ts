import type { Status } from '@/components/ui/StatusTag';

/**
 * Nilai status dari cuking-be ditulis dengan huruf kapital di tiap kata, sedangkan teks
 * situs memakai huruf kapital seperti kalimat. Nilai aslinya tetap dikirim ke API,
 * hanya teks tampilannya yang diganti. 'Hanya di Kafe' ditampilkan "Penghuni kafe"
 * supaya sama dengan saringan galeri.
 */
const labels: Partial<Record<Status, string>> = {
  'Hanya di Kafe': 'Penghuni kafe',
  'Menunggu Konfirmasi WA': 'Menunggu konfirmasi WA',
  'Jadwal Wawancara Disepakati': 'Jadwal wawancara disepakati',
  'Wawancara Selesai': 'Wawancara selesai',
  'Disetujui (Diadopsi)': 'Disetujui',
  'Menunggu Konfirmasi': 'Menunggu konfirmasi',
  'Tidak Hadir': 'Tidak hadir',
  'Perlu Konfirmasi': 'Perlu konfirmasi',
  'Red Flag': 'Red flag',
  warn: 'Peringatan',
  error: 'Serius',
};

export const statusLabel = (status: Status): string => labels[status] ?? status;
