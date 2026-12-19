# desain

## sumber arah

file Figma `F5cwwiZMZDHn1pGmIP9b3H`: halaman Home, Components, dan Screens. token di `src/styles/index.css` mengikuti file itu. styling memakai kelas Tailwind, tanpa kelas CSS buatan sendiri selain utilitas `wrap` untuk lebar konten.

## palet 60:30:10

| porsi | token | hex | dipakai untuk |
| --- | --- | --- | --- |
| 60 | bone, white | `#FAF8F3`, `#FFFFFF` | latar halaman dan panel |
| 30 | primary, primary-dark | `#9FD5C7`, `#82C2B2` | kartu, tombol utama, pilihan aktif, footer |
| 10 | tang | `#F9AF56` | pil kata di beranda, status menunggu, promo |

pendukung: ink `#2A1A16`, body `#5A4642`, mute `#76625D` untuk teks. line `#E6DFD6` untuk pemisah. field `#8E7E78` untuk garis kontrol. green `#24564C` dan green-dark `#1C453D` (Secondary Tosca Gelap PDF) untuk teks tautan, ikon, garis fokus, dan indikator di latar terang. mint `#E4F4EF` untuk latar ikon lembut. leaf `#9FD5C7` untuk status positif. brick `#A3352A` untuk error dan hapus.

primary memakai Main Tosca Design Guideline Digital 2024 (`#9FD5C7`) dengan teks `ink`/`body` agar lolos AA; Secondary Tosca Gelap (`#24564C`) dipakai untuk teks, ikon, dan garis di latar terang. warna bawaan Tailwind dimatikan, jadi kelas di luar daftar ini tidak menghasilkan apa pun.

| pasangan | rasio |
| --- | --- |
| ink di bone | 15.73 |
| body di bone | 8.28 |
| mute di bone | 5.38 |
| ink di primary | 10.19 |
| body di primary | 5.36 |
| ink di primary-dark | 8.20 |
| green di bone | 7.88 |
| green di mint | 7.36 |
| ink di tang | 8.98 |
| ink di leaf | 10.19 |
| putih di brick | 6.77 |
| field di putih (garis kontrol, ambang 3) | 3.88 |

## huruf

Bricolage Grotesque 800 untuk judul dan angka besar, Instrument Sans untuk sisanya. keduanya berlisensi OFL, satu berkas variabel di `public/fonts`.

## bentuk

foto 6 px, tombol dan input 10 px, kartu 12 px. pil hanya untuk status dan saringan. bayangan `shadow-raised` hanya untuk panel yang perlu menonjol: galeri, kartu hijau, formulir, dialog.

## ilustrasi dan ikon

kucing merek duduk di tepi panel sebagai hiasan (`alt` kosong). foto asli tetap dipakai setiap kali kucing tertentu ditampilkan. ikon memakai Phosphor (`@phosphor-icons/react`, MIT).

## gerak

kata di judul beranda berganti tiap 2,2 detik. pembaca layar mendapat kalimat tetap. semua gerak mati saat `prefers-reduced-motion: reduce`.

## beda dari Figma

| di Figma | di kode | alasan |
| --- | --- | --- |
| jam reservasi yang penuh dicoret | hanya hari libur dan jam lewat yang dicoret | cuking-be tidak punya endpoint ketersediaan meja |
| kode dikirim admin lewat WhatsApp | pemesan yang mengirim konfirmasi ke admin | `whatsapp_confirmation_url` dari BE memang begitu arahnya |
| screening 10 pertanyaan | 6 pertanyaan | mengikuti formulir yang ada |
| "Gula Aren paling laris" | "Ngopi dulu" | tidak ada data penjualan |
