# desain

## sumber arah

`Design Guide Bilik Kucing (Digital 2024)` dari materi brand UMKM, ditambah post profil kucing dan menuboard resmi. semua warna, huruf, dan bentuk diambil dari situ, bukan dari selera default.

## palet

| peran | nama | hex | dipakai untuk |
| --- | --- | --- | --- |
| dasar | cream | `#F4F1E5` | latar halaman |
| permukaan | paper | `#FFFDF8` | kartu, form |
| merek | tosca | `#9FD5C7` | tombol sekunder, badge status, blok kuis |
| merek gelap | tosca deep | `#24564C` | tautan, fokus, aksen teks |
| teks | brown | `#512E2D` | semua teks utama |
| teks lembut | brown muted | `#6B5453` | keterangan sekunder |
| aksen | orange | `#F9AF56` | label harga, status baru |
| error | clay deep | `#8A3B3B` | pesan gagal |

kontrol kontras (dihitung, bukan dikira):

| pasangan | rasio |
| --- | --- |
| brown di cream | 10.44 |
| cream di brown | 10.44 |
| brown di tosca | 7.21 |
| brown di orange | 6.35 |
| tosca deep di cream | 7.39 |
| brown muted di cream | 6.15 |
| clay deep di cream | 7.6 |

tosca dan orange tidak pernah dipakai sebagai warna teks di atas cream, karena rasionya 1.45 dan 1.64.

## huruf

- headline: `Capuche` (dari folder brand), khusus ukuran besar: judul halaman, nama kucing, harga. tidak dipakai untuk teks panjang karena dekoratif.
- teks: `Noto Sans` reguler dan bold, sesuai design guide.

## dial

Reading this as: cat cafe + adoption site for Depok visitors, warm editorial language, dial ENERGY 2 / RHYTHM 2 / MOTION 1.

- ENERGY 2: warna berani di dua blok besar saja (hero dan blok kuis), sisanya cream tenang.
- RHYTHM 2: bagian berganti komposisi (dua kolom, daftar bergaris, blok warna penuh), tidak semuanya grid kartu.
- MOTION 1: hanya hover dan transisi warna. tidak ada animasi masuk atau loop.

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
