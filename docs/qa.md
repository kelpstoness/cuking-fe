# QA

Dijalankan 20 November 2026 pada `http://127.0.0.1:5173` dengan `VITE_API_MODE=mock`, Node 22.23.1.

## perintah dan hasil

| perintah        | hasil                                                            |
| --------------- | ---------------------------------------------------------------- |
| `npx tsc -b`    | lolos, tanpa error                                               |
| `npx eslint .`  | 0 error, 3 warning (react-refresh pada berkas provider dan hook) |
| `npm run build` | lolos, 1.51 detik                                                |

potongan keluaran build:

```text
dist/assets/query-F6YQJ1dg.js      35.58 kB │ gzip: 10.48 kB
dist/assets/router-CT36htBj.js     92.53 kB │ gzip: 31.31 kB
dist/assets/forms-CQEHeeOd.js     121.46 kB │ gzip: 37.56 kB
dist/assets/index-DCdsIyTn.js     127.95 kB │ gzip: 33.22 kB
dist/assets/react-DGKvP9Ja.js     218.45 kB │ gzip: 67.83 kB
```

halaman admin dimuat terpisah (3 sampai 7 kB per halaman), jadi halaman publik tidak membawa kode admin.

## uji klik per elemen

| langkah                            | hasil nyata                                                                               |
| ---------------------------------- | ----------------------------------------------------------------------------------------- |
| beranda                            | 8 profil kucing terbaca, 5 di antaranya berstatus Tersedia                                |
| katalog, filter sifat `Manja`      | daftar menyempit, jumlah ikut berubah                                                     |
| katalog `?q=zzz`                   | state kosong "Belum ada kucing yang cocok dengan filter ini" dan tombol hapus filter      |
| katalog `?gagal=1`                 | state error "Daftar kucing gagal dimuat" dengan tombol coba muat ulang                    |
| profil Tuna (Hanya di Kafe)        | muncul keterangan belum dibuka untuk adopsi, tombol ajukan adopsi tidak dirender          |
| kuis langkah 1                     | tombol Lanjut nonaktif sampai satu opsi dipilih                                           |
| kuis 6 langkah                     | pindah ke `/hasil`, 3 kartu dengan skor 80.0, 75.0, dan 74.0, alasan berbeda per kucing   |
| form adopsi, submit kosong         | 4 pesan validasi muncul termasuk persetujuan data                                         |
| form adopsi lengkap                | halaman "Pengajuan terkirim" status Baru, nomor WhatsApp ikut tampil                      |
| login admin                        | `admin@bilikkucing.test` masuk ke `/admin`                                                |
| `/admin/pengajuan`                 | 2 baris, klik Tinjau membuka detail                                                       |
| ubah status ke Ditinjau            | toast "Status pengajuan diperbarui."                                                      |
| `/admin/kucing`                    | 8 baris, ubah nama Tuna menjadi Tuna Uji, tersimpan dan langsung tampil di katalog publik |
| `/admin/menu` tambah "Es Kopi Uji" | 25 baris, item muncul di halaman menu publik                                              |
| `/admin/promo` aktifkan promo      | kartu promo muncul di halaman menu publik                                                 |
| `/admin/artikel` simpan draf       | tidak tampil di `/artikel`                                                                |
| terbitkan artikel                  | tampil di `/artikel`                                                                      |
| ulasan di `/tentang`               | kirim 4 bintang, muncul "Ulasanmu sudah masuk", masuk ke `/admin/ulasan`                  |
| sesi bertahan                      | reload dan pindah halaman tetap login                                                     |

## responsif

viewport 390 x 844, diukur dengan `document.documentElement.scrollWidth - window.innerWidth`:

| halaman       | luapan horizontal |
| ------------- | ----------------- |
| beranda       | 0 px              |
| katalog       | 0 px              |
| profil kucing | 0 px              |
| menu          | 0 px              |
| kuis          | 0 px              |

filter katalog membungkus chip sifat ke tiga baris tanpa terpotong. tabel admin memakai `overflow-x-auto` pada layar sempit.

## pemeriksaan lapisan visual baru

| hal                        | hasil                                                                                                                                                       |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| aset ilustrasi             | 8 maskot kucing plus 8 aset dekorasi, 404 KB di `public/illustrations`                                                                                      |
| reveal saat scroll         | di tab aktif: 4 elemen di atas lipatan langsung opacity 1, sisanya 0 lalu jadi 1 setelah digulir. tidak ada konten yang tertinggal tersembunyi              |
| parallax hero              | `translate3d(0, 12.8px, 0)` pada scroll 320px                                                                                                               |
| konten di atas lipatan     | memakai `reveal-instant`, tanpa transisi, jadi tidak ada frame pudar saat halaman dibuka                                                                    |
| luapan horizontal 390px    | beranda, katalog, profil kucing: 0 px                                                                                                                       |
| kuis setelah label diubah  | tetap sampai `/hasil`, 3 kartu, label "dari 100" muncul 3 kali                                                                                              |
| kontras sidebar admin baru | teks brown di paper, item aktif tosca-deep di tosca-soft, semua di atas 7:1                                                                                 |
| latar                      | tidak ada lagi section coklat selebar layar, brown hanya teks, tombol, dan elemen kecil                                                                     |
| latar hampir putih         | body `#FAF9F5`, kartu `#FFFFFF`, cream brand hanya untuk hover dan badge. brown di base 11.21, brown-muted 5.70                                             |
| bahasa komponen            | tidak ada kartu berbingkai di halaman publik, `.card-flat` jadi blok bergaris atas, tidak ada pil selain penanda status (titik 6px), tombol outline dihapus |
| chip filter ponsel         | tinggi 44px di 390px (sebelumnya 28-30px), label Sifat di atas chip, baris chip digeser horizontal tanpa scrollbar terlihat                                 |
| chat                       | desktop pakai tautan Tanya di header, panel kanan bawah 21rem, tidak menutupi filter. tombol melayang hanya muncul di bawah 768px                           |
| kartu kucing               | tinggi tiga kartu sama 456px di 1440px, maskot 48px sejajar kanan bawah, nama tidak pernah tertutup                                                         |
| batas kontrol              | tombol outline dan tepi input memakai brown alpha 45 sampai 55 persen supaya batas komponen di atas latar putih tetap 3:1                                   |

## putaran 2, 4 Desember 2026

hasil ukur putaran ini:

| uji                                     | hasil                                                                                   |
| --------------------------------------- | --------------------------------------------------------------------------------------- |
| axe-core 4.10.2, 11 rute, 390 dan 1440  | 0 violation                                                                             |
| canonical dan og:url                    | ada di semua rute publik, judul per halaman                                             |
| luapan horizontal 390 dan 1440, 11 rute | 0 px                                                                                    |
| jam buka                                | 5 kasus diuji lewat node: Senin tutup, 11.59 tutup, 12.00 buka, 20.59 buka, 21.00 tutup |
| kolom konten beranda                    | satu tepi kiri 137 px dan lebar 1152 px untuk semua seksi di 1440                       |
| label uppercase beranda                 | 5, semuanya kategori menu                                                               |
| elemen radius besar beranda             | 8, semuanya bingkai foto dan titik status                                               |
| katalog                                 | 6 kartu per halaman, filter sifat Pemalu menyempit jadi 2                               |
| kuis                                    | 6 langkah, hasil 3 kartu, label cocok dan alasan tampil                                 |
| form adopsi kosong                      | 3 pesan validasi: pilih domisili, tulis rutinitas, centang persetujuan                  |
| login adopter dan admin                 | masuk ke /akun dan /admin, panel pengajuan 2 baris, kucing 8 baris                      |
| menu mobile                             | terbuka, Escape menutup, fokus kembali ke tombol                                        |
| tautan /#alur                           | mendarat di seksi alur, scrollY 1809, top 0                                             |

## putaran 3, 4 Desember 2026

arahan pemilik: tinta jangan coklat, pakai hitam dari logo. beranda disusun ulang, footer hitam.

| hal          | hasil                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------- |
| tinta        | semua teks dan tombol memakai `ink #150D0D`, kontras di page 18.2, `ink-muted` 7.24         |
| coklat       | tinggal di logo, tidak dipakai di UI                                                        |
| beranda      | 4 blok: papan depan, papan kucing, di kafe, mampir. tinggi 3465 px di 1440, sebelumnya 4594 |
| papan kucing | daftar baris dengan foto persegi 80-96 px, bukan grid kartu                                 |
| radius       | kontrol 2 px, kartu 4 px, lengkung hanya untuk potret kucing                                |
| footer       | hitam penuh sampai baris kredit, teks krem                                                  |
| axe          | 0 violation di 8 rute, 390 dan 1440                                                         |
| luapan       | 0 px di 8 rute, 390 dan 1440                                                                |

## temuan putaran 3 yang sudah diperbaiki

1. query berhenti pada status `paused` saat tab tidak fokus, sehingga area data kosong tanpa keterangan. sekarang state memuat memakai `isPending`, dan `onlineManager` disinkronkan saat start.
2. tombol kuis bisa ditekan tanpa memilih jawaban, sekarang nonaktif dengan petunjuk singkat.
3. label "Sedang dibuka" pada beranda ambigu untuk jumlah kucing, diganti "Sedang mencari rumah".
4. status "belum dibuka untuk adopsi" sebelumnya hanya di bagian bawah profil, sekarang tampil tepat di bawah nama.
5. harga dan judul promo tidak konsisten antara navigasi dan judul halaman, diseragamkan menjadi "Menu & promo".
6. berkas logo putih ternyata tanpa teks, sidebar admin sekarang memakai lambang di kotak cream plus nama kafe.
7. copy terlalu panjang dan menjelaskan hal yang tidak perlu, diganti kalimat pendek dengan nada santai Jakarta.
8. ilustrasi brand tidak terpakai, sekarang jadi maskot per kucing, latar blob, tombol tanya, pin alamat, dan halaman 404.

## batasan putaran 3

- unggah foto kucing masih berupa URL, belum ada pemilih berkas.
- endpoint non-auth belum ada di `cuking-be`, jadi mode live baru bisa untuk auth.
- reset kata sandi, verifikasi email, dan notifikasi WhatsApp belum ada.
- belum ada unit test otomatis. verifikasi dilakukan manual lewat klik dan build.
- ukuran berkas gambar total 2.4 MB di `public/`, belum pakai CDN.
- jam buka baru tersedia dalam bentuk hari (Selasa sampai Minggu, Senin tutup). jam pastinya belum ada di materi UMKM, jadi tidak ditampilkan supaya tidak mengarang.

## putaran 4, 13 Desember 2026

hasil ukur putaran ini:

| uji                                              | hasil                                                          |
| ------------------------------------------------ | -------------------------------------------------------------- |
| axe-core 4.10.2, 20 rute, 390 dan 1440           | 0 violation                                                    |
| Lighthouse beranda                               | performa 100, aksesibilitas 100, SEO 100                       |
| Lighthouse katalog, profil kucing, menu, tentang | 99, 98, 98, 100                                                |
| CLS profil kucing                                | 0.253 ke 0.003 setelah keadaan memuat diberi tinggi satu layar |
| `robots.txt` dan `sitemap.xml`                   | ada, valid, 6 rute publik                                      |
| meta akun, formulir, hasil kuis, 404, dan admin  | judul sendiri dan `noindex, nofollow`                          |
| navigasi klien antar halaman                     | robots dan judul ikut berubah, tidak tertinggal                |
| balasan 204 dan non-JSON                         | tidak lagi melempar error parsing                              |
| token 401                                        | dibersihkan, sesi berakhir, pengguna diarahkan masuk           |
| `?lanjut=`                                       | hanya menerima path internal                                   |
| `npm audit --omit=dev`                           | 0 celah                                                        |
| `tsc -b`, `eslint`, `npm run build`              | 0 error, 3 warning lama, build 1.69 s                          |

batasan yang tercatat di putaran itu sudah tertutup. lihat status terbaru di bawah.

## status 14 Desember 2026

bagian di atas adalah riwayat tiap putaran. keadaan sekarang:

- mode live dipakai di produksi. kucing, screening, pengajuan adopsi, artikel, menu, promo, dan panel admin memanggil `cuking-be` lewat `/api/v1`.
- screening berisi 10 pertanyaan. hasil dan riwayatnya ada di `/kuis`; `/hasil` hanya mengalihkan ke sana.
- build menulis HTML per rute (`scripts/seo-pages.mjs`) dan `sitemap.xml` dari data API.
- foto kucing bisa diunggah sebagai berkas dari panel admin, bukan hanya URL.
- halaman lupa kata sandi dan verifikasi email sudah ada.
- yang masih terbuka: unit test otomatis, notifikasi WhatsApp, dan pemantauan kucing setelah adopsi.
