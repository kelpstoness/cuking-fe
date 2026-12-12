# desain

## sumber arah

`Design Guide Bilik Kucing (Digital 2024)` dari materi brand UMKM, ditambah post profil kucing dan menuboard resmi. semua warna, huruf, dan bentuk diambil dari situ, bukan dari selera default.

## palet

Sumber: `Design Guide Bilik Kucing (Digital 2024)`, halaman Main Colors dan Secondary Color Palette.

| token | hex | sumber | dipakai untuk |
| --- | --- | --- | --- |
| page | `#F4F1E5` | main color | latar halaman. krem merek dipakai sebagai bidang utama, bukan kertas putih. namanya page, bukan base, supaya tidak bentrok dengan kelas ukuran huruf `text-base` |
| cream | `#F4F1E5` | main color | bidang krem yang sama dengan latar, dipakai eksplisit untuk pita mitra dan blok lembut |
| tosca | `#9FD5C7` | main color | tombol sekunder, badge status, blok kuis |
| orange | `#F9AF56` | main color | label harga, status baru |
| ink | `#150D0D` | hitam dari palet merek | semua teks, tombol utama, garis. dipakai sejak putaran 3, menggantikan coklat sebagai tinta UI |
| ink-muted | `#57534E` | turunan netral | keterangan sekunder |
| brown | `#512E2D` | main color | hanya di logo dan materi cetak, tidak dipakai di UI |
| tosca-mid | `#69B5AB` | secondary | hover tombol sekunder |
| tosca-deep | `#24564C` | secondary | tautan, bidang gelap, aksen teks |
| orange-deep | `#C57C25` | secondary | bintang rating, nomor bab |
| clay | `#B05C5B` | secondary | garis state gagal |
| sand | `#EDDAA8` | secondary | badge status, banner informasi, skeleton |
| brown-muted | `#65635D` | secondary | keterangan sekunder |
| paper | `#FFFDF8` | turunan | permukaan kartu dan form, sedikit lebih terang dari latar |
| tosca-soft | `#D7ECE5` | turunan | blok lembut, tag sifat |
| clay-deep | `#8A3B3B` | turunan | teks pesan gagal, perlu rasio AA |

Sebagian besar token adalah warna persis dari guideline. Sisanya turunan dengan alasan: `page` memakai krem merek apa adanya, `paper` untuk permukaan kartu yang perlu lebih terang dari latar, `tosca-soft` sebagai tint tosca untuk blok lembut, dan `clay-deep` karena `clay` asli hanya mencapai rasio 4.10 di atas latar sehingga tidak lolos AA untuk teks.

Batas kontrol (tombol outline dan tepi input) memakai ink dengan alpha 25 sampai 55 persen, karena di atas krem alpha rendah gagal mencapai syarat 3:1 untuk batas komponen.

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
| ink di page | 16.95 |
| ink-muted di page | 6.74 |
| ink di paper | 18.86 |
| page di ink | 16.95 |
| ink di tosca-soft | 15.54 |
| ink di sand | 13.87 |
| ink-muted di paper | 7.50 |
| ink-muted di tosca-soft | 6.18 |
| tosca-deep di page | 7.39 |
| tosca-deep di tosca-soft | 6.78 |
| cream di tosca-deep | 7.39 |
| sand di tosca-deep | 6.05 |
| clay-deep di page | 6.70 |
| orange-deep di paper | 3.27 |

tosca dan orange tidak pernah dipakai sebagai warna teks di atas latar, karena rasionya 1.56 dan 1.76. orange-deep hanya dipakai untuk bintang rating di atas paper, sebagai objek grafis dengan ambang 3:1, bukan untuk teks. nomor bab memakai clay-deep supaya lolos AA untuk teks kecil.

## dial

Reading this as: cat cafe + adoption site for Depok visitors, warm editorial language, dial ENERGY 3 / RHYTHM 3 / MOTION 2.

- ENERGY 3: satu judul sampul fluid sampai 5.4rem, satu foto besar di sampul, dan dua bidang warna penuh di beranda. Bidang warna dipakai untuk bab, bukan hiasan.
- RHYTHM 3: tiap bab punya komposisi sendiri: sampul asimetris 7/5, kisi kartu lalu daftar baris, daftar langkah bernomor, papan menu gelap, dan dua foto bertingkat.
- MOTION 2: masuk hero berurutan, reveal saat scroll, foto terungkap lewat mask, zoom lambat pada foto. Tidak ada loop dekoratif.

Garis rambut dan penanda bab bernomor mengikat halaman seperti daftar isi majalah. Latar bergantian antara page, tosca-soft, dan tosca-deep. Satu-satunya panel coklat selebar layar adalah footer; isi halaman memakai krem dan tosca.

## huruf

dua jenis huruf, dua peran.

| peran | huruf | alasan |
| --- | --- | --- |
| judul dan angka besar | Capuche | mengikuti headline treatment di design guide, langsung terasa sebagai merek kafe |
| teks isi, label, tombol | Figtree | bentuknya lebih hangat dari Noto Sans dan tidak berebut dengan Capuche. satu berkas variabel menutup 300 sampai 900 |

Teks isi tetap memakai enam langkah tetap: 13, 16, 18, 24, 36, 64 px. Judul memakai skala fluid terpisah supaya tidak ada lompatan antara ponsel dan layar lebar:

| kelas | ukuran | dipakai untuk |
| --- | --- | --- |
| `display-hero` | 2.6rem sampai 5.4rem | judul sampul beranda dan kepala halaman |
| `display-xl` | 2.15rem sampai 3.6rem | judul bab dan judul halaman dalam |
| `display-lg` | 1.7rem sampai 2.4rem | subjudul, nama kucing, pertanyaan kuis |
| `display-name` | 2.8rem sampai 5.2rem | nama kucing di halaman profil |

Label kecil memakai kalimat biasa, bukan uppercase. Satu-satunya huruf besar adalah nomor bab dan label status.

## ilustrasi

Sumber: `Content/06 ILLUSTRATIONS` dari paket brand. Delapan pose kucing tetap disimpan, tetapi setelah putaran 3 hanya dipakai di konteks tanpa foto: halaman 404 dan empty state. Blok kuis, login, hasil, dan kartu kucing memakai foto asli, supaya satu kucing tidak punya dua wajah dan halaman terasa seperti terbitan foto, bukan sticker sheet.

Aset pendukung seperti `blob`, `cloud`, `bubble`, `pin`, `stamp`, dan `goodies` tidak dipakai di antarmuka. Halaman dibangun dari foto, tipografi, garis rambut, dan bidang warna.

## bentuk

- semua foto memakai `photo-frame`: sudut 4 px, tanpa bayangan, tanpa lengkung. Foto kucing, kafe, menu, dan artikel memakai bahasa bentuk yang sama.
- tombol, input, chip, dan tab memakai radius 2 px. pil hanya untuk badge status, radio kuis, dan tombol ikon bulat.
- kartu dan panel memakai radius 4 px. tidak ada bayangan kecuali panel melayang (dialog, chat, toast).
- garis pemisah memakai ink 12 sampai 25 persen, tidak pernah abu netral.

## susunan beranda

beranda dibaca seperti sampul majalah kafe, bukan halaman kampanye. lima bab, masing-masing dengan komposisi berbeda:

1. sampul: label terbit dan lokasi di kepala, judul sampul di kiri, foto potret 4:5 di kanan dengan kartu kucing unggulan menempel di bawah foto. di bawahnya pita tiga kolom: hari ini, alamat, jumlah kucing.
2. kucing: tiga kartu besar dengan foto, lalu tiga kucing sisanya sebagai daftar baris. komposisi campuran ini menghindari kisi kartu yang rata.
3. alur adopsi: bidang tosca-soft. penjelasan di kiri, daftar 01 sampai 03 di kanan dengan garis rambut dan nomor Capuche.
4. menu: bidang tosca-deep. papan harga dengan titik pemandu di kiri, foto ruang utama di kanan yang terungkap lewat mask.
5. mampir: alamat dan jam di kiri sebagai daftar, dua foto bertingkat di kanan.

tidak ada pita statistik, kartu bertumpuk, atau bagian artikel di beranda. alur adopsi lengkap lima langkah ada di halaman tentang.

latar halaman krem `#F4F1E5`, permukaan kartu `#FFFDF8`, aksen tosca-deep dan clay-deep. nomor bab memakai clay-deep di atas krem dan sand di atas tosca-deep.

## gerak

| gerak | nilai | dipakai di |
| --- | --- | --- |
| masuk hero | opacity 0 ke 1, naik 14px, 700ms, jeda 0 sampai 250ms | judul, paragraf, tombol |
| foto masuk | scale 1.035 ke 1, 1050ms | foto sampul |
| reveal | opacity 0 ke 1, naik 14px, 550ms, cubic-bezier(.22,.61,.36,1) | judul bab, daftar, blok teks |
| foto terungkap | clip-path dari bawah, 900ms, gambar mengecil dari 1.06 ke 1 | foto bab menu dan mampir |
| jeda antar item | 60 sampai 80ms | kisi kucing, daftar menu |
| garis tautan | background-size 0 ke 100 persen, 300ms | navigasi dan tautan teks |
| zoom foto | scale 1.03, 700ms | foto artikel saat hover |

Semua dimatikan saat `prefers-reduced-motion: reduce`. Konten di atas lipatan tampil tanpa animasi. Reveal punya timer pengaman 1.6 detik supaya konten tidak pernah tertinggal tak terlihat kalau observer gagal jalan.

## header

- header lengket dengan garis rambut bawah, logo di kiri, lima tautan di tengah, dan Reservasi berisi tinta di kanan. Tautan aktif ditandai warna ink penuh dan garis bawah yang tumbuh saat hover.
- Tanya tidak ada di header. satu tombol mengapung di kanan bawah membuka panel tanya.
- di bawah 768 px header memuat logo, tombol menu, dan reservasi di dalam panel. panel menu adalah daftar bernomor bergaya daftar isi, ditutup baris WhatsApp, jam buka, dan masuk akun.

## motif identitas

- penanda bab bernomor: nomor kecil clay-deep, garis rambut, label. muncul sekali per seksi.
- titik pemandu harga pada papan menu, seperti menuboard kafe.
- garis rambut 1 px sebagai pemisah, bukan kartu bertumpuk atau bayangan.
- huruf awal besar hanya di paragraf cerita panjang: tentang dan profil kucing.

## keputusan dan alasannya

| keputusan | alasan |
| --- | --- |
| teks besar pakai Capuche | mengikuti headline treatment di design guide, langsung terasa sebagai merek kafe |
| foto memakai bingkai 4 px yang sama | bangunan dibaca sebagai satu terbitan; lengkung per jenis foto membuat halaman terasa tempelan |
| tanpa bayangan di kartu | kartu memakai garis rambut, bayangan hanya untuk panel melayang (dialog, chat) supaya elevasi punya arti |
| ikon digambar sendiri | set ikon populer membuat semua situs terlihat sama, ikon di sini mengikuti bentuk sederhana ilustrasi kafe |
| tidak ada mode gelap | produk konten dan foto makanan, latar terang lebih tepat. belum ada kebutuhan mode gelap |
| aksen orange terbatas | orange hanya di harga, nomor bab, dan bintang rating, supaya tetap jadi aksen |

## aset

| aset | sumber |
| --- | --- |
| foto kucing dan kafe | paket foto resmi Bilik Kucing (`Content/02 PHOTOS`), dipotong dan dikompres ke webp |
| logo | `Content/03 LOGOS/logo ig.png` (wordmark) dan `logo-mark.png` (lambang tanpa teks) |
| font | `Content/04 FONTS`: Capuche untuk judul. Teks isi memakai Figtree (OFL, satu berkas variabel 300 sampai 900), Noto Sans hanya cadangan glyph |
| menu dan harga | menuboard 2024 |
