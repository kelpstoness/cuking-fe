# produk

## masalah

Informasi menu, profil kucing, dan reservasi Bilik Kucing tersebar di Instagram dan WhatsApp. Proses awal adopsi masih lewat Google Form dan ditinjau manual satu per satu oleh pengelola.

## pengguna

| pengguna | kebutuhan | halaman |
| --- | --- | --- |
| pengunjung kafe | jam buka, alamat, menu, promo, reservasi | beranda, menu, tentang |
| calon adopter | profil kucing, cocok atau tidak dengan rumahnya, cara mengajukan | katalog, profil kucing, kuis, hasil, form adopsi |
| pengelola kafe | perbarui data kucing, menu, promo, artikel, tinjau pengajuan, baca ulasan | panel admin |

## alur utama

1. pengunjung membuka beranda, melihat kucing yang sedang dibuka untuk adopsi.
2. calon adopter mengisi kuis 6 langkah, mendapat 3 kucing dengan skor dan alasan.
3. dari hasil atau profil kucing, calon adopter masuk lalu mengirim pengajuan adopsi.
4. pengajuan masuk ke panel admin dengan status Baru, pengelola meninjau dan mengubah status.
5. status terlihat di halaman akun pemohon.

## peta halaman

publik:

| rute | isi |
| --- | --- |
| `/` | hero, kucing terbaru, ringkasan kuis, cuplikan menu, artikel, kontak |
| `/kucing` | katalog dengan pencarian, filter status, usia, sifat, urutan, pagination |
| `/kucing/:id` | profil kucing: foto, sifat, vaksin dan steril, cerita rescue, catatan kesehatan |
| `/kuis` | 6 langkah, satu pertanyaan per layar |
| `/hasil` | 3 rekomendasi dengan skor dan alasan, ringkasan jawaban |
| `/adopsi/:id` | form pengajuan, wajib masuk |
| `/menu` | menu per kategori, promo aktif, info reservasi |
| `/artikel`, `/artikel/:slug` | daftar dan isi artikel |
| `/tentang` | cerita kafe, alur adopsi, kontak, mitra shelter, form ulasan |
| `/masuk`, `/daftar`, `/akun` | auth dan status pengajuan milik sendiri |

admin:

| rute | isi |
| --- | --- |
| `/admin/masuk` | login pengelola |
| `/admin` | antrean pengajuan yang menunggu keputusan, ringkasan isi situs |
| `/admin/kucing`, `/admin/kucing/baru`, `/admin/kucing/:id` | daftar dan form kucing |
| `/admin/pengajuan`, `/admin/pengajuan/:id` | antrean dan detail pengajuan, ubah status dan catatan |
| `/admin/menu`, `/admin/promo` | CRUD menu dan promo |
| `/admin/artikel`, `/admin/artikel/:id` | daftar dan editor artikel, draf atau terbit |
| `/admin/ulasan` | ulasan masuk dan rata-rata bintang |
| `/admin/pengaturan` | alamat, jam buka, WhatsApp, Instagram, meta bawaan |

## di luar cakupan

pembayaran online, integrasi POS, pemantauan kucing setelah adopsi, unggah berkas foto (masih URL), notifikasi email atau WhatsApp otomatis.
