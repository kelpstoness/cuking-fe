import { useState } from 'react';

/**
 * Memotong daftar yang sudah diambil utuh menjadi halaman.
 * `resetKey` berisi saringan aktif; saat berubah, daftar kembali ke halaman 1.
 */
export function usePaged<T>(rows: T[], resetKey = '', perPage = 10) {
  const [state, setState] = useState({ page: 1, key: resetKey });
  const wanted = state.key === resetKey ? state.page : 1;
  // Menghapus baris terakhir di halaman akhir tidak boleh menyisakan halaman kosong.
  const page = Math.min(wanted, Math.max(1, Math.ceil(rows.length / perPage)));

  return {
    items: rows.slice((page - 1) * perPage, page * perPage),
    pagination: {
      page,
      total: rows.length,
      perPage,
      onChange: (next: number) => setState({ page: next, key: resetKey }),
    },
  };
}
