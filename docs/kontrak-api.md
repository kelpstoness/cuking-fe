# kontrak API

## bentuk respons

semua respons BE memakai amplop berikut, sesuai `cuking-be/src/utils/apiResponse.js`:

```json
{ "success": true, "message": "Success", "data": {}, "meta": { "total": 8, "page": 1, "per_page": 6 } }
```

error:

```json
{ "success": false, "message": "Email atau kata sandi salah." }
```

autentikasi memakai JWT Bearer. token disimpan di localStorage pada kunci `cuking.token`.

## endpoint yang dipakai

semua path di bawah `/api/v1`. pemanggilannya ada di `src/lib/api/liveApi.ts`, perubahan bentuk data di `src/lib/api/adapters.ts`.

| kelompok | path |
| --- | --- |
| akun | `/auth/register`, `/auth/login`, `/auth/google`, `/auth/google/link`, `/auth/refresh`, `/auth/me`, `/auth/logout`, `/auth/verify-email`, `/auth/resend-verification`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/set-password`, `/auth/change-password` |
| profil dan pengguna | `/users/me`, `/users/me/avatar`, `/users`, `/users/:id` |
| kucing | `/cats`, `/cats/:id`, `/cats/:id/status` |
| screening | `/adoptions/preferences`, `/adoptions/recommendations/me` |
| penilaian hasil screening | `/adoptions/reviews`, `/adoptions/reviews/me`, `/adoptions/reviews/summary`, `/adoptions/reviews/:id`, `/adoptions/reviews/:id/analyze` |
| pengajuan adopsi | `/adoptions/form-options`, `/adoptions/tickets`, `/adoptions/tickets/:id`, `/adoptions/tickets/:id/cancel` |
| reservasi | `/reservations`, `/reservations/me`, `/reservations/code/:code`, `/reservations/:id`, `/reservations/:id/cancel` |
| ulasan kafe | `/feedbacks`, `/feedbacks/summary`, `/feedbacks/:id`, `/feedbacks/:id/analyze`, `/feedbacks/:id/sentiment` |
| konten | `/menus`, `/promos`, `/articles`, `/articles/content-images`, `/shelters`, `/site-settings`, `/site-settings/logo`, `/site-settings/hero-images` |
| admin | `/dashboard/summary`, `/rag/knowledge`, `/security/logs`, `/security/summary`, `/health` |

## endpoint yang tidak dipakai

- `/cats/ai-feed`, `/rag/documents`, `/adoptions/training-pairs`: untuk layanan AI, bukan untuk browser.
- endpoint khusus foto per modul, `/adoptions/preferences/me`, dan `GET /users/me`: datanya sudah tercakup endpoint di atas.

## pemetaan

- status kucing `Tidak Tersedia` di BE tampil sebagai `Hanya di Kafe`. tiga lainnya sama: `Tersedia`, `Dalam proses`, `Diadopsi`.
- satu screening hanya bisa dinilai satu kali. kiriman kedua dibalas 409 `DUPLICATE_MODEL_REVIEW`.
- `/cats` dibatasi 100 baris per halaman. daftar admin mengambil semua halaman lalu dipotong di klien.
