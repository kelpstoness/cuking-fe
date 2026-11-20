# desain

## sumber arah

`Design Guide Bilik Kucing (Digital 2024)` dari materi brand UMKM, ditambah post profil kucing dan menuboard resmi. semua warna, huruf, dan bentuk diambil dari situ, bukan dari selera default.

## palet

Sumber: `Design Guide Bilik Kucing (Digital 2024)`, halaman Main Colors dan Secondary Color Palette.

| token | hex | sumber | dipakai untuk |
| --- | --- | --- | --- |
| base | `#FAF9F5` | turunan dari cream | latar halaman |
| cream | `#F4F1E5` | main color | hover, badge maskot, isi input chat |
| tosca | `#9FD5C7` | main color | tombol sekunder, badge status, blok kuis |
| orange | `#F9AF56` | main color | label harga, status baru |
| brown | `#512E2D` | main color | semua teks utama |
| tosca-mid | `#69B5AB` | secondary | hover tombol sekunder |
| tosca-deep | `#24564C` | secondary | tautan, fokus, aksen teks |
| orange-deep | `#C57C25` | secondary | bintang rating |
| clay | `#B05C5B` | secondary | garis state gagal |
| sand | `#EDDAA8` | secondary | badge status, banner informasi, skeleton |
| brown-muted | `#65635D` | secondary | keterangan sekunder |
| paper | `#FFFFFF` | turunan | permukaan kartu dan form |
| tosca-soft | `#D7ECE5` | turunan | blok lembut, tag sifat |
| clay-deep | `#8A3B3B` | turunan | teks pesan gagal, perlu rasio AA |

Sepuluh dari empat belas token adalah warna persis dari guideline. Empat sisanya turunan dengan alasan: `base` karena latar cream terasa terlalu kuning untuk halaman panjang, `paper` untuk permukaan kartu yang perlu lebih terang dari latar, `tosca-soft` sebagai tint tosca untuk blok lembut, dan `clay-deep` karena `clay` asli hanya mencapai rasio 4.10 di atas latar sehingga tidak lolos AA untuk teks.

Batas kontrol (tombol outline dan tepi input) memakai brown dengan alpha 45 sampai 55 persen, karena di atas latar hampir putih alpha 25 persen hanya mencapai 1.59 dan tidak memenuhi syarat 3:1 untuk batas komponen.

Warna guideline yang belum dipakai beserta alasannya:

| warna | alasan belum dipakai |
| --- | --- |
| `#FFFFA9` kuning pucat | terlalu terang untuk teks, dan belum ada permukaan yang butuh kuning |
| `#427EBC` biru | tidak ada elemen biru di antarmuka, menambah warna tanpa fungsi |
| `#905007` coklat tua | perannya untuk teks di atas orange, sedangkan brown sudah 6.35 di atas orange |
| `#B5B3AB` abu netral | `brown-muted` lebih hangat dan sudah lolos AA |
| `#150D0D` hitam | teks memakai brown, hitam tidak dibutuhkan |

kontrol kontras (dihitung, bukan dikira):

| pasangan | rasio |
| --- | --- |
| brown di base | 11.21 |
| brown di paper | 11.81 |
| base di brown | 11.21 |
| brown di tosca | 7.21 |
| brown di orange | 6.35 |
| brown di sand | 8.54 |
| brown di tosca-soft | 9.57 |
| tosca-deep di base | 7.94 |
| tosca-deep di tosca-soft | 6.78 |
| brown-muted di base | 5.70 |
| brown-muted di paper | 6.01 |
| brown-muted di tosca-soft | 4.87 |
| clay-deep di base | 7.20 |

tosca dan orange tidak pernah dipakai sebagai warna teks di atas latar, karena rasionya 1.56 dan 1.76. brown-muted juga tidak dipakai di atas sand, karena rasionya 4.35.

## dial

Reading this as: cat cafe + adoption site for Depok visitors, warm playful language, dial ENERGY 2 / RHYTHM 2 / MOTION 2.

- ENERGY 2: satu blok tosca besar (kuis) dan satu blob besar di hero. sisanya cream tenang.
- RHYTHM 2: komposisi berganti tiap bagian: dua kolom, grid kartu, daftar bergaris, blok tosca penuh.
- MOTION 2: reveal saat scroll, hover lift, satu maskot mengambang, parallax tipis. tidak ada loop dekoratif di luar maskot.

tidak ada section coklat selebar layar. brown dipakai untuk teks, tombol utama, dan elemen kecil. latar bergantian antara cream, paper, dan tosca-soft saja.

## ilustrasi

Sumber: `Content/06 ILLUSTRATIONS` dari paket brand. delapan pose kucing dipakai sebagai maskot per kucing di katalog, dengan penempatan sebagai badge lingkaran di sudut foto.

| berkas | asal | dipakai untuk |
| --- | --- | --- |
| `tuna.webp` | Tuna 1 | Tuna, maskot hero |
| `micah.webp` | Tuna 2 | Micah |
| `merry.webp` | Loki 1, warna diubah ke oranye | Merry |
| `loki.webp` | Loki 3 | Loki, blok kuis |
| `boncil.webp` | Dusty 1 | Boncil |
| `dusty.webp` | Dusty 2 | Dusty |
| `maya.webp` | Pichi 1 | Maya, kartu kunjungan |
| `petsy.webp` | Pichi 2, warna diubah ke coklat | Petsy, halaman 404 |

Catatan: tiga pose diwarnai ulang dengan ImageMagick karena paket hanya punya pose oranye, hitam, dan kelabu. warnanya disesuaikan dengan warna bulu kucing masing-masing. semua berkas transparan, webp lossless, total 404 KB untuk 16 aset.

Aset lain: `blob-1`, `blob-2` untuk latar lembut, `cloud` sebagai aksen, `bubble` untuk tombol tanya, `pin` untuk alamat, `stamp` dan `cat-face` sebagai stiker, `goodies` untuk merchandise.

Alasan bentuk badge lingkaran: menyatukan pose yang berbeda siluet tanpa menutupi wajah kucing di foto.

## gerak

| gerak | nilai | dipakai di |
| --- | --- | --- |
| reveal | opacity 0 ke 1, naik 14px, 500ms, cubic-bezier(.22,.61,.36,1) | judul bagian, kartu, artikel |
| jeda antar item | 60 sampai 80ms | grid kartu dan daftar |
| hover lift | naik 4px, 250ms | kartu kucing |
| zoom foto | scale 1.04, 500ms | foto kartu saat hover |
| maskot mengambang | naik turun 10px, 7 detik | hero dan blok kuis saja |
| parallax | 0.04 kali scroll, maksimal 26px | foto hero |

Semua dimatikan saat `prefers-reduced-motion: reduce`. reveal punya timer pengaman 1.4 detik supaya konten tidak pernah tertinggal tak terlihat kalau observer gagal jalan.

## motif identitas

- bingkai foto melengkung (`arch-frame`), meniru potret kucing di feed @bilik.kucing.
- label harga berbentuk lingkaran orange seperti papan menu kafe.
- nomor langkah dan badge status memakai pil, bukan kotak.

## keputusan dan alasannya

| keputusan | alasan |
| --- | --- |
| teks besar pakai Capuche | mengikuti headline treatment di design guide, langsung terasa sebagai merek kafe |
| foto kucing dibingkai lengkung | meniru potret di post profil kucing, membedakan dari kartu katalog biasa |
| tanpa bayangan di kartu | kartu memakai garis tipis coklat, bayangan hanya untuk panel melayang (dialog, chat) supaya elevasi punya arti |
| ikon digambar sendiri | set ikon populer membuat semua situs terlihat sama, ikon di sini mengikuti bentuk sederhana ilustrasi kafe |
| tidak ada mode gelap | produk konten dan foto makanan, latar terang lebih tepat. belum ada kebutuhan mode gelap |
| aksen orange terbatas | orange hanya di harga dan status baru, supaya tetap jadi aksen |

## aset

| aset | sumber |
| --- | --- |
| foto kucing dan kafe | paket foto resmi Bilik Kucing (`Content/02 PHOTOS`), dipotong dan dikompres ke webp |
| logo | `Content/03 LOGOS/logo ig.png` (wordmark) dan `logo-mark.png` (lambang tanpa teks) |
| font | `Content/04 FONTS`: Capuche, Noto Sans |
| menu dan harga | menuboard 2024 |
