# Bilik Kucing - Cat Cafe & Eatery (Frontend Web & Admin Dashboard)

Frontend web publik dan dashboard admin untuk platform digital **Bilik Kucing - Cat Cafe & Eatery** (*Capstone Project* Program **Asah 2026** oleh Dicoding, didukung GoTo, tim **A26-CS044**). Aplikasi ini dibangun dengan **React 19**, **TypeScript 5.9**, **Vite 7**, dan **Tailwind CSS 4**, serta berjalan dalam dua mode data: mode **mock** (`localStorage`, tanpa backend) dan mode **live** (terintegrasi penuh dengan `cuking-be` di produksi https://bilikkucing.com).

[![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![TanStack Query](https://img.shields.io/badge/TanStack_Query-5-ff4154?logo=reactquery&logoColor=white)](https://tanstack.com/query)
[![React Router](https://img.shields.io/badge/React_Router-7-ca4245?logo=reactrouter&logoColor=white)](https://reactrouter.com)
[![Axios](https://img.shields.io/badge/Axios-1-5a29e4?logo=axios&logoColor=white)](https://axios-http.com)
[![Zod](https://img.shields.io/badge/Zod-4-3068b7?logo=zod&logoColor=white)](https://zod.dev)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat)](LICENSE)

---

## Repository Terkait

| Repository | Deskripsi | Tautan |
| :--- | :--- | :--- |
| **cuking-be** | Backend REST API (Express.js, PostgreSQL, Redis, Cloudinary) | https://github.com/kelpstoness/cuking-be |
| **cuking-wa** | Layanan Webhook & Notifikasi WhatsApp | https://github.com/kelpstoness/cuking-wa |
| **cuking-ai** | Layanan AI (Rekomendasi Adopsi, Sentimen, & Chatbot RAG) | https://github.com/kelpstoness/cuking-ai |
| **cuking-ds** | Data Science, Dataset, & Pemodelan ML | https://github.com/kelpstoness/cuking-ds |

---

## Daftar Isi

1. [Arsitektur Aplikasi & Tech Stack](#1-arsitektur-aplikasi--tech-stack)
2. [Fitur Utama](#2-fitur-utama)
   - [2.1 Sisi Publik](#21-sisi-publik)
   - [2.2 Panel Admin (`/admin`)](#22-panel-admin-admin)
3. [Peta Rute](#3-peta-rute)
   - [3.1 Rute Publik](#31-rute-publik)
   - [3.2 Rute Admin](#32-rute-admin)
4. [Struktur Proyek](#4-struktur-proyek)
5. [Instalasi & Konfigurasi Environment](#5-instalasi--konfigurasi-environment)
6. [Menjalankan Aplikasi & Mode Data](#6-menjalankan-aplikasi--mode-data)
7. [Integrasi API, Keamanan Sisi Klien, & SEO Build](#7-integrasi-api-keamanan-sisi-klien--seo-build)
8. [Dokumentasi Internal (`docs/`)](#8-dokumentasi-internal-docs)
9. [Tim Pengembang](#9-tim-pengembang)
10. [Lisensi](#10-lisensi)

---

## 1. Arsitektur Aplikasi & Tech Stack

Aplikasi berupa *Single Page Application* (SPA) dengan *code splitting* per rute (`lazy` di React Router 7). Seluruh komunikasi data melewati satu lapisan abstraksi `src/lib/api/` sehingga setiap halaman bekerja sama baik di mode **mock** maupun **live**.

```mermaid
flowchart LR
    USR["Browser (Pengunjung / Admin)"] --> SPA["React 19 + Vite SPA (Lazy Routes)"]
    SPA --> RQ["TanStack Query 5 (Cache & Mutations)"]
    RQ --> API["src/lib/api (Pemilih Mode)"]
    API -->|VITE_API_MODE=mock| MOCK["src/mocks/mockApi.ts (localStorage)"]
    API -->|VITE_API_MODE=live| HTTP["http.ts (Axios + Single-Flight Refresh)"]
    HTTP --> ADP["adapters.ts (Pemetaan Skema BE ke Domain)"]
    ADP --> BE["cuking-be REST API (/api/v1)"]
    HTTP --> AI["cuking-ai Proxy (/api/chat)"]
    SPA --> GOAUTH["Google OAuth 2.0"]
    SPA --> CLD["Cloudinary CDN (sizedPhoto)"]
```

### Tech Stack

| Komponen | Teknologi | Kegunaan |
| :--- | :--- | :--- |
| **UI Library & Bahasa** | React 19.1 + TypeScript 5.9 | Antarmuka deklaratif dengan pengecekan tipe ketat (`tsc -b`) |
| **Build Tool** | Vite 7 | Dev server cepat, bundling ES module, chunking produksi |
| **Styling** | Tailwind CSS 4 (`@tailwindcss/vite`) | Design token kustom (`src/styles/index.css`) sesuai *design guideline* Bilik Kucing |
| **Routing** | React Router 7 | Routing publik & admin dengan lazy loading dan redirect URL lama |
| **Server State** | TanStack Query 5 | Caching, deduplikasi, invalidasi otomatis, & polling status WhatsApp |
| **HTTP Client** | Axios 1 (`src/lib/api/http.ts`) | Satu instance untuk API, chatbot, & unduhan berkas dengan `withCredentials: true` |
| **Form & Validasi** | React Hook Form 7 + Zod 4 | Validasi formulir sisi klien dengan `@hookform/resolvers` |
| **Rich Text Editor** | TipTap 3 | Editor artikel admin dengan dukungan gambar inline |
| **Autentikasi Eksternal** | `@react-oauth/google` | Login & penautan akun Google OAuth 2.0 |
| **Ikon** | `@phosphor-icons/react` | Satu keluarga ikon konsisten di seluruh antarmuka |
| **Lint & Format** | ESLint 9 + Prettier 3 | Standar kualitas kode dan kerapian format |

---

## 2. Fitur Utama

### 2.1 Sisi Publik

- **Beranda (`/`)**: Terintegrasi penuh dengan endpoint live BE tanpa fallback dummy pada mode live (fallback lokal hanya aktif di mode mock). Memuat tagline & tautan Instagram hero, galeri kucing (`GET /cats`), kartu menu *best seller* (`GET /menus`), penghuni kafe (`is_in_cafe=Ya`), cerita kafe, spotlight mitra shelter (`PartnerShelters`), ajakan screening/rekomendasi teratas, artikel terbaru, informasi kunjungan + ringkasan HTM Catroom Area, serta FAQ live (`GET /faqs`).
- **Adopsi & Katalog Kucing (`/adopsi`)**: Filter status, usia, jenis kelamin, shelter, pencarian URL-synced, pengurutan kecocokan dari hasil screening, profil lengkap kucing (`/adopsi/:catId`) dengan galeri foto dan tautan asal shelter, formulir pengajuan adopsi (`/adopsi/:catId/ajukan`), serta timeline **Alur adopsi** (`#alur`) dengan tautan aksi kontekstual.
- **Screening AI & Ulasan Model (`/kuis`, `/hasil`)**: Kuesioner preferensi gaya hidup 10 pertanyaan untuk menghasilkan 3 rekomendasi kucing beserta alasannya, dilengkapi ulasan hasil rekomendasi yang dianalisis sentimennya oleh layanan AI.
- **Menu, Promo, & Paket HTM Catroom Area (`/menu#htm`)**: Rumah utama informasi HTM Catroom Area dan paket promo (menampilkan 4 paket pertama dengan tombol `"Lihat semua N paket"` agar tidak membebani halaman), daftar promo berjalan, seksi **Menu best seller**, filter kategori sticky, serta status ketersediaan menu.
- **Reservasi Meja & Cek Status (`/reservasi`, `/reservasi/cek`)**: Pemilihan tanggal/jam berdasarkan jam buka di `site_settings`, batas tamu dinamis untuk `Catroom Area`, ringkasan HTM & paket hemat lipat (`<details>`), konfirmasi WhatsApp, serta pengecekan status reservasi publik dengan kode.
- **Artikel Edukasi (`/artikel`, `/artikel/:slug`)**: Daftar artikel terbit, halaman baca lengkap dengan rendering HTML tersanitasi, metadata SEO, dan *structured data* JSON-LD.
- **Tentang, Mitra Shelter, & Donasi (`/tentang#shelter`)**: Cerita Bilik Kucing, showcase penuh **Mitra shelter** (foto, cerita, alamat, tautan Google Maps, kontak, serta strip **Donasi langsung** dengan tombol **Salin** nomor rekening bank/e-wallet), section *Mampir atau tanya* dengan **Google Maps embed**, dan form ulasan kafe.
- **Autentikasi & Akun (`/masuk`, `/daftar`, `/akun`)**: Registrasi dengan verifikasi OTP email, reset password, Google Sign-In & penautan manual, profil pengguna, dan pemantauan riwayat pengajuan adopsi.
- **Widget Chatbot AI ("Tanya kafe")**: Aktif di mode live saat `VITE_CHATBOT_ENABLED=true`, mengirim pertanyaan melalui proxy `/api/chat` ke layanan `cuking-ai`.

### 2.2 Panel Admin (`/admin`)

- **Dashboard (`/admin`)**: Ringkasan KPI seluruh modul dari `GET /dashboard/summary` serta lencana antrean pengajuan & reservasi menunggu di sidebar.
- **Kucing (`/admin/kucing`)**: CRUD katalog kucing lengkap beserta galeri foto dan status adopsi/kafe.
- **Pengajuan Adopsi (`/admin/pengajuan`)**: Tinjauan tiket dengan flag risiko, jadwal wawancara, perubahan status *state machine*, dan tautan WhatsApp.
- **Reservasi (`/admin/reservasi`)**: Daftar, pencarian, konfirmasi, dan pembatalan reservasi meja.
- **Mitra Shelter (`/admin/shelter`)**: CRUD shelter dengan dukungan `address`, `google_maps_url`, daftar `donation_accounts` (maks 10 rekening/e-wallet), upload foto, impor spreadsheet Excel/CSV, dan unduh template.
- **Menu (`/admin/menu`)**: CRUD menu dengan `RupiahInput` (format Rupiah otomatis), filter & toggle cepat *best seller*.
- **Promo (`/admin/promo`)**: CRUD banner promo beserta rentang tanggal aktif.
- **Artikel (`/admin/artikel`)**: Editor TipTap dengan upload gambar inline, panel analisis SEO (`focus_keyword`, `tags`, `is_noindex`), dan status `Draf`/`Terbit`.
- **Ulasan & Sentimen (`/admin/ulasan`)**: Pantauan ulasan kafe & hasil sentimen AI, serta tautan ke dasbor sentimen tim Data Science (`VITE_DS_DASHBOARD_URL`).
- **FAQ (`/admin/faq`) & Basis Pengetahuan (`/admin/pengetahuan`)**: Pengelolaan pertanyaan umum dan dokumen RAG untuk chatbot.
- **Pengguna (`/admin/pengguna`) & Keamanan (`/admin/keamanan`)**: Manajemen akun/role serta pantauan status layanan `/health` dan log keamanan IP.
- **Pengaturan Situs (`/admin/pengaturan`)**: Pengaturan identitas kafe, jam buka, kontak, HTM Catroom Area beserta paket promo terhubung ke menu (`RupiahInput`), gambar hero/logo, SEO bawaan, ringkasan chatbot, dan kartu **Notifikasi WhatsApp** (`#whatsapp`) yang terintegrasi dengan `GET /whatsapp/status`, `POST /whatsapp/reset`, dan `POST /whatsapp/test` (status koneksi, nomor aktif, antrean pesan, polling QR otomatis tiap 4 detik, reset sesi dengan konfirmasi, dan kirim pesan tes).

---

## 3. Peta Rute

### 3.1 Rute Publik

| Rute | Halaman | Keterangan |
| :--- | :--- | :--- |
| `/` | `HomePage` | Beranda utama (bundel awal) |
| `/adopsi` | `CatalogPage` | Galeri kucing dengan filter & section `#alur` |
| `/adopsi/:catId` | `CatDetailPage` | Profil detail kucing (UUID atau `{slug}-{kode}`) |
| `/adopsi/:catId/ajukan` | `AdoptionPage` | Formulir pengajuan adopsi (khusus pengunjung) |
| `/kucing` | Redirect | Mengalihkan URL lama ke `/adopsi` |
| `/kucing/:catId` | Redirect | Mengalihkan URL lama ke `/adopsi/:catId` |
| `/kuis` | `QuizPage` | Screening preferensi 10 pertanyaan |
| `/hasil` | `ResultPage` | Hasil 3 rekomendasi kucing AI |
| `/menu` | `MenuPage` | Menu kafe, promo, best seller, & HTM (`#htm`) |
| `/artikel` | `ArticlesPage` | Daftar artikel edukasi |
| `/artikel/:slug` | `ArticleDetailPage` | Detail artikel |
| `/tentang` | `AboutPage` | Cerita kafe, mitra shelter (`#shelter`), peta, & ulasan |
| `/reservasi` | `ReservationPage` | Formulir reservasi meja |
| `/reservasi/terkirim` | `ReservationSentPage` | Halaman sukses dengan kode reservasi |
| `/reservasi/cek` | `ReservationLookupPage` | Cek status reservasi publik |
| `/masuk`, `/daftar` | `LoginPage`, `RegisterPage` | Login & registrasi akun |
| `/verifikasi-email` | `VerifyEmailPage` | Verifikasi OTP email 6 digit |
| `/lupa-password`, `/reset-password` | `ForgotPasswordPage`, `ResetPasswordPage` | Pemulihan kata sandi via OTP |
| `/akun` | `AccountPage` | Profil & riwayat pengajuan (wajib login) |

### 3.2 Rute Admin

| Rute | Halaman | Keterangan |
| :--- | :--- | :--- |
| `/admin/masuk` | `AdminLoginPage` | Halaman masuk pengelola |
| `/admin` | `AdminDashboardPage` | Ringkasan KPI & antrean |
| `/admin/kucing`, `/admin/kucing/baru`, `/admin/kucing/:catId` | `AdminCatsPage`, `AdminCatFormPage` | Daftar & formulir kucing |
| `/admin/pengajuan`, `/admin/pengajuan/:id` | `AdminApplicationsPage`, `AdminApplicationDetailPage` | Daftar & detail tinjauan pengajuan adopsi |
| `/admin/reservasi` | `AdminReservationsPage` | Kelola reservasi meja |
| `/admin/shelter` | `AdminSheltersPage` | Kelola mitra shelter & rekening donasi |
| `/admin/menu` | `AdminMenuPage` | Kelola menu & penanda *best seller* |
| `/admin/promo` | `AdminPromoPage` | Kelola promo kafe |
| `/admin/artikel`, `/admin/artikel/baru`, `/admin/artikel/:id` | `AdminArticlesPage`, `AdminArticleEditorPage` | Daftar & editor artikel TipTap |
| `/admin/ulasan` | `AdminFeedbackPage` | Ulasan kafe & sentimen AI |
| `/admin/faq` | `AdminFaqPage` | Kelola FAQ |
| `/admin/pengetahuan` | `AdminKnowledgePage` | Dokumen basis pengetahuan RAG |
| `/admin/pengguna` | `AdminUsersPage` | Kelola akun pengguna & admin |
| `/admin/keamanan` | `AdminSecurityPage` | Kesehatan sistem & log keamanan |
| `/admin/pengaturan` | `AdminSettingsPage` | Pengaturan situs, HTM, & setup WhatsApp (`#whatsapp`) |

---

## 4. Struktur Proyek

```text
cuking-fe/
├── docs/                       # Dokumentasi produk, kontrak API, desain, data, alur kerja, & QA
├── public/                     # Font merek, logo, foto kafe/kucing/menu, ilustrasi maskot
├── scripts/
│   ├── catPath.mjs             # Helper slug/URL profil kucing untuk skrip Node (sinkron dengan src/lib/catPath.ts)
│   ├── seo-pages.mjs           # Generator HTML statis per rute dari data API
│   └── sitemap.mjs             # Generator sitemap.xml
├── src/
│   ├── app/                    # router.tsx, RequireAuth, VisitorOnly, RouteError, RouteEffects
│   ├── components/
│   │   ├── layout/             # PublicLayout, SiteHeader, SiteFooter, AdminLayout
│   │   └── ui/                 # Button, Field (termasuk RupiahInput), Dialog, FilterChips, Pagination, States, Toast, dll.
│   ├── features/
│   │   ├── about/              # Halaman Tentang, showcase shelter & donasi, data tim
│   │   ├── account/            # Halaman Akun & riwayat pengajuan
│   │   ├── admin/              # Halaman admin, MenuForm, WhatsAppSetupCard, editor artikel
│   │   ├── adoption/           # Formulir pengajuan adopsi
│   │   ├── articles/           # Daftar & detail artikel
│   │   ├── auth/               # Context/Provider autentikasi, login, daftar, OTP, Google OAuth
│   │   ├── cats/               # CatalogPage (/adopsi), CatDetailPage, CatCard, PhotoCarousel
│   │   ├── chat/               # ChatWidget ("Tanya kafe")
│   │   ├── home/               # HomePage, HomeSections, CatGallery, RotatingWord
│   │   ├── menu/               # MenuPage (/menu#htm), best seller, kategori, promo
│   │   ├── misc/               # NotFoundPage
│   │   ├── quiz/               # Screening 10 pertanyaan, hasil, & ulasan model
│   │   ├── reservation/        # Reservasi meja, halaman terkirim, & cek status
│   │   └── site/               # Hook useSiteSettings
│   ├── lib/
│   │   ├── api/                # index.ts (mock/live), http.ts (Axios), liveApi.ts, adapters.ts, errorCodes.ts
│   │   ├── adoptionSteps.ts    # Sumber tunggal langkah alur adopsi
│   │   ├── catAreaHtm.ts       # Parser harga & paket promo HTM Catroom Area
│   │   ├── catPath.ts          # Pembentuk URL kanonikal profil kucing
│   │   ├── catPhoto.ts         # Transformasi ukuran foto (Unsplash/Cloudinary) & fallback
│   │   ├── format.ts           # Rupiah, tanggal, tautan WhatsApp, Google Maps & embed URL
│   │   └── structuredData.ts   # Generator skema JSON-LD (kafe, FAQ, breadcrumb)
│   ├── mocks/                  # mockApi.ts & seed.ts (penyimpanan localStorage)
│   ├── seo/                    # pages.json (judul & deskripsi SEO per rute)
│   ├── styles/                 # index.css (tema Tailwind v4, token warna & tipografi)
│   └── types/                  # api.ts & domain.ts
├── .env.example                # Template variabel environment
├── index.html                  # Dokumen root SPA
├── package.json
└── vite.config.ts
```

---

## 5. Instalasi & Konfigurasi Environment

Salin template environment sebelum menjalankan aplikasi:

```bash
cp .env.example .env.local
```

Daftar variabel environment:

| Variabel | Default / Contoh | Keterangan |
| :--- | :--- | :--- |
| `VITE_API_MODE` | `mock` | `mock` (data lokal di `localStorage`) atau `live` (memanggil `cuking-be`) |
| `VITE_API_URL` | `http://localhost:5000/api/v1` | Basis URL API saat `VITE_API_MODE=live`. Build produksi memakai `/api/v1` bila kosong |
| `VITE_SITE_URL` | `https://bilikkucing.com` | Origin publik untuk canonical URL, Open Graph, dan sitemap (tanpa garis miring di akhir) |
| `VITE_GOOGLE_CLIENT_ID` | *(kosong)* | Client ID Google OAuth untuk tombol login/tautkan akun Google |
| `VITE_CHATBOT_ENABLED` | *(kosong)* | Isi `true` untuk menampilkan tombol & widget chat `"Tanya kafe"` di mode live |
| `VITE_CHAT_PATH` | `/api/chat` | Alamat endpoint chat melalui reverse proxy ke `cuking-ai` |
| `VITE_DS_DASHBOARD_URL` | `https://dashboard-cuking.vercel.app` | Tautan dasbor sentimen tim Data Science di `/admin/ulasan` (kosongkan untuk menyembunyikan) |
| `SITEMAP_API_URL` *(opsional, build-time)* | *(kosong)* | URL API saat menjalankan `npm run build` / `npm run seo:pages` untuk membuat `sitemap.xml` dan HTML per rute dinamis |

---

## 6. Menjalankan Aplikasi & Mode Data

```bash
npm install
npm run dev    # http://localhost:5173
```

### Mode Mock vs Mode Live

- **`VITE_API_MODE=mock` (default)**: seluruh data berasal dari `src/mocks/seed.ts` dan disimpan di `localStorage` dengan kunci `cuking-mock-v2`. Untuk mengulang data contoh ke kondisi awal, jalankan `localStorage.removeItem('cuking-mock-v2')` di console browser lalu muat ulang halaman.
- **`VITE_API_MODE=live`**: aplikasi berkomunikasi langsung dengan `cuking-be` melalui `VITE_API_URL` (atau `/api/v1` di produksi). Beranda tidak menampilkan teks atau foto dummy jika endpoint BE mengembalikan data kosong.

### Akun Bawaan Mode Mock

| Peran | Email | Kata sandi |
| :--- | :--- | :--- |
| `admin` | `admin@bilikkucing.test` | `admin123` |
| `adopter` | `adopter@bilikkucing.test` | `adopter123` |

*(Untuk akun bawaan mode live, lihat seeder `01_seed_users.js` di repo `cuking-be`.)*

### Daftar Skrip NPM

| Perintah | Fungsi |
| :--- | :--- |
| `npm run dev` | Menjalankan server pengembangan Vite di `http://localhost:5173` |
| `npm run build` | Typecheck (`tsc -b`), build produksi ke `dist/`, lalu generate sitemap & HTML SEO |
| `npm run seo:pages` | Menulis ulang `sitemap.xml` dan HTML per rute dari `SITEMAP_API_URL` |
| `npm run preview` | Menjalankan hasil build produksi secara lokal |
| `npm run typecheck` | Pengecekan tipe TypeScript (`tsc -b --pretty`) |
| `npm run lint` | Pemeriksaan ESLint (`eslint .`) |
| `npm run format` | Memformat berkas `src/**/*.{ts,tsx,css}` dengan Prettier |

---

## 7. Integrasi API, Keamanan Sisi Klien, & SEO Build

- **Klien HTTP Tunggal (`src/lib/api/http.ts`)**: Memakai satu instance Axios dengan `withCredentials: true` dan `responseType: 'text'` agar pesan error JSON, `code`, dan `request_id` dari BE tetap terbaca rapi meski terjadi error dari reverse proxy.
- **Single-Flight Token Refresh**: Access token JWT (`15m`) disimpan di `localStorage` (`cuking.token`); refresh token disimpan di cookie `HttpOnly` dari BE. Jika beberapa request mendapat `401` bersamaan, hanya satu panggilan refresh yang dijalankan (`refreshInFlight`) dan seluruh request lain menunggu hasilnya.
- **Adapter Terpusat (`src/lib/api/adapters.ts`)**: Menerjemahkan seluruh bentuk respons backend (termasuk `cat_area_htm_promos`, `donation_accounts`, `is_best_seller`, dan URL gambar) ke tipe domain di `src/types/domain.ts`, sehingga komponen UI tidak bergantung langsung pada nama kolom mentah BE.
- **Optimasi & Keamanan Frontend**: URL foto Cloudinary/Unsplash disesuaikan ukurannya via `sizedPhoto()`, *structured data* JSON-LD disuntikkan untuk profil kafe, FAQ, dan breadcrumb (`src/lib/structuredData.ts`), dan skrip `scripts/seo-pages.mjs` + `scripts/sitemap.mjs` menyiapkan HTML statis per rute saat `SITEMAP_API_URL` diisi pada build produksi.

---

## 8. Dokumentasi Internal (`docs/`)

| Dokumen | Isi |
| :--- | :--- |
| [docs/produk.md](docs/produk.md) | Masalah, pengguna, alur utama, dan peta halaman |
| [docs/kontrak-api.md](docs/kontrak-api.md) | Bentuk respons BE, daftar endpoint, dan pemetaan ke skema |
| [docs/desain.md](docs/desain.md) | Sumber warna, tipografi, token desain, ilustrasi, gerak, dan keputusan UI |
| [docs/data-awal.md](docs/data-awal.md) | Asal data awal dan daftar data yang masih berupa contoh |
| [docs/kerja-dev.md](docs/kerja-dev.md) | Konvensi branch, commit, PR, dan environment |
| [docs/qa.md](docs/qa.md) | Hasil pengujian, temuan, dan batasan |

---

## 9. Tim Pengembang

Proyek Capstone Program **Asah 2026** oleh Dicoding (tim **A26-CS044**), dikembangkan bersama pengelola Bilik Kucing:

| Nama | Peran |
| :--- | :--- |
| **Azra Hudaya** | AI Full-Stack Developer |
| **Muhamad Danendra Prawiraamijoyo** | AI Full-Stack Developer |
| **Zahwa Annisa Hendajani** | Data Science Specialist |
| **Adam Kevin** | Data Science Specialist |
| **Yazid Hilmi Allamsyah** | Next-Gen AI Engineer |
| **Aldi Kurnia Fadillah** | Next-Gen AI Engineer |

---

## 10. Lisensi

Proyek ini dirilis di bawah [MIT License](LICENSE).
