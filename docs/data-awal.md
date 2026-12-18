# data awal

mode `mock` memakai data di `src/mocks/seed.ts`. fungsinya supaya frontend bisa dikerjakan dan diuji sebelum endpoint non-auth tersedia.

## yang diambil dari materi resmi

- 8 profil kucing: Tuna, Loki, Boncil, Merry, Dusty, Maya, Micah, Petsy. cerita rescue, sifat, jenis kelamin, dan kategori usia diambil dari post profil kucing Bilik Kucing.
- 24 item menu beserta harga, dari menuboard: kopi signature, espresso, teh dan minuman buah, makanan, snack dan dessert.
- identitas usaha: alamat, nomor WhatsApp, Instagram, dari `site_settings` pada SQL dan materi use case.
- jam buka: `Selasa sampai Minggu, 12.00 sampai 21.00, Senin tutup`, dari bio Instagram resmi @bilik.kucing. status buka/tutup dihitung dari jam ini, bukan tebakan.
- artikel: ditulis untuk proyek ini berdasarkan pertanyaan yang muncul di wawancara. bukan salinan dari akun lain.

## yang masih contoh

- status adopsi tiap kucing. data asli belum dipublikasikan per kucing.
- `energy_score` dan `sociability_score` (skala 1 sampai 5), dipakai kuis untuk menghitung skor.
- promo: dua entri dibuat nonaktif, jadi halaman publik menampilkan state kosong yang jujur.
- dua pengajuan adopsi ditandai `is_simulated = true` dan diberi nama "Pemohon Simulasi", sesuai kolom penanda di SQL.
- foto tiap kucing dipilih dari paket foto resmi berdasarkan kemiripan warna dan jenis. ganti dengan foto per kucing lewat panel admin saat tersedia.

## mengatur ulang

buka konsol browser lalu jalankan:

```js
localStorage.removeItem('cuking-mock-v2');
location.reload();
```

data kembali ke kondisi awal. perubahan yang dibuat lewat panel admin hilang.
