# cuking-fe

frontend website Bilik Kucing: galeri kucing rescue, screening kecocokan, pengajuan adopsi, reservasi meja, menu, promo, artikel, dan panel admin untuk pengelola kafe.

[![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![TanStack Query](https://img.shields.io/badge/TanStack_Query-5-ff4154?logo=reactquery&logoColor=white)](https://tanstack.com/query)
[![React Router](https://img.shields.io/badge/React_Router-7-ca4245?logo=reactrouter&logoColor=white)](https://reactrouter.com)
[![Axios](https://img.shields.io/badge/Axios-1-5a29e4?logo=axios&logoColor=white)](https://axios-http.com)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat)](LICENSE)

## apa ini

frontend untuk capstone Asah 2026 tim A26-CS044, UMKM Bilik Kucing (cat cafe & eatery, Kukusan, Beji, Depok). dua sisi dalam satu aplikasi:

- publik: beranda, galeri kucing dengan filter dan status, profil kucing, reservasi meja dan cek status, akun dengan verifikasi email, screening 10 pertanyaan, 3 kucing rekomendasi beserta alasannya, penilaian hasil screening, form pengajuan adopsi, menu dan promo, artikel, halaman tentang dan ulasan.
- admin: ringkasan antrean pengajuan, kelola kucing, tinjau pengajuan dan ubah status, reservasi, shelter, pengguna, basis pengetahuan chatbot, log keamanan, kelola menu, promo, artikel, ulasan, pengaturan situs.

backend ada di repo terpisah `cuking-be` dan tidak disentuh dari sini.

## jalan cepat

```bash
cp .env.example .env.local   # isi VITE_GOOGLE_CLIENT_ID kalau perlu login Google
npm install
npm run dev                  # http://localhost:5173
```

mode default `VITE_API_MODE=mock`, jadi aplikasi jalan tanpa backend. akun contoh:

| peran | email | kata sandi |
| --- | --- | --- |
| admin | admin@bilikkucing.test | admin123 |
| adopter | adopter@bilikkucing.test | adopter123 |

## skrip

| perintah | isi |
| --- | --- |
| `npm run dev` | server pengembangan |
| `npm run build` | typecheck lalu build produksi ke `dist/` |
| `npm run preview` | jalankan hasil build |
| `npm run typecheck` | `tsc -b` |
| `npm run lint` | eslint |
| `npm run seo:pages` | tulis ulang HTML per rute dan `sitemap.xml` dari data API |
| `npm run format` | prettier |

## struktur

| folder | isi |
| --- | --- |
| `src/features/` | halaman per domain: home, cats, quiz, adoption, reservation, menu, articles, about, auth, account, admin |
| `src/components/ui/` | primitif: button, field, dialog, toast, pagination, saringan, status |
| `src/components/layout/` | header publik, footer, sidebar admin |
| `src/lib/api/` | klien HTTP berbasis Axios (`http.ts`, satu instance untuk API, chat, dan unduhan), pemilih mode mock atau live |
| `src/mocks/` | data awal dan API tiruan dengan penyimpanan lokal |
| `src/types/` | tipe domain mengikuti `Bilik Kucing.sql` |
| `public/` | font merek, logo, foto kucing dan kafe, ilustrasi maskot |
| `docs/` | catatan produk, kontrak API, desain, data, alur kerja, QA |

## mode data

- `VITE_API_MODE=mock` (default): data dari `src/mocks/`, disimpan di localStorage, reset lewat `localStorage.removeItem('cuking-mock-v2')`.
- `VITE_API_MODE=live`: memanggil `VITE_API_URL`. Produksi memakai `/api/v1` dan backend `cuking-be` sudah menyediakan seluruh endpoint yang dipakai aplikasi ini.

## dokumentasi

- `docs/produk.md`: masalah, pengguna, alur, peta halaman
- `docs/kontrak-api.md`: bentuk respons BE, endpoint, pemetaan ke skema
- `docs/desain.md`: sumber warna dan huruf, token, ilustrasi, gerak, keputusan desain
- `docs/data-awal.md`: asal data contoh dan mana yang masih contoh
- `docs/kerja-dev.md`: branch, commit, PR, env
- `docs/qa.md`: hasil uji, temuan, dan batasan

## status

semua alur publik dan admin berjalan di mode mock maupun live. produksi memakai mode live di https://bilikkucing.com dengan `cuking-be` di belakang `/api/v1`.
