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

## sudah ada di cuking-be

| metode | path | catatan |
| --- | --- | --- |
| POST | `/api/v1/auth/register` | body `full_name`, `email`, `password`, `whatsapp_number?`, `city_or_address?` |
| POST | `/api/v1/auth/login` | body `email`, `password`, kembalikan `user` dan `token` |
| POST | `/api/v1/auth/google` | body `id_token` dari Google Identity Services |
| GET | `/api/v1/auth/me` | butuh Bearer |
| PUT | `/api/v1/auth/profile` | `full_name`, `whatsapp_number`, `city_or_address`, `avatar_url` |
| PUT | `/api/v1/auth/change-password` | `old_password`, `new_password` |
| POST | `/api/v1/auth/logout` | |
| GET | `/api/v1/health` | status server, postgres, redis |

## usulan endpoint (belum ada di BE)

mengikuti tabel pada `Bilik Kucing.sql`. frontend sudah memanggil path ini di mode live, jadi BE cukup menyesuaikan.

| metode | path | data |
| --- | --- | --- |
| GET | `/site-settings` | satu baris `site_settings` |
| PUT | `/site-settings` | ubah pengaturan, admin |
| GET | `/cats` | query `q`, `status`, `gender`, `age_category`, `personality`, `sort`, `page`, `per_page` |
| GET | `/cats/:id` | satu kucing plus `photos` dan `shelter` |
| POST, PUT, DELETE | `/cats`, `/cats/:id` | admin |
| GET | `/menus` | semua menu |
| POST, PUT, DELETE | `/menus`, `/menus/:id` | admin |
| GET | `/promos?active=1` | promo aktif dan belum kedaluwarsa |
| POST, PUT, DELETE | `/promos`, `/promos/:id` | admin |
| GET | `/articles?status=Terbit` | artikel publik |
| GET | `/articles/:slug` | satu artikel |
| POST, PUT, DELETE | `/articles`, `/articles/:id` | admin |
| POST | `/recommendations` | body preferensi, balas `preference_id` dan 3 rekomendasi dengan `match_score` dan `match_reason` |
| POST | `/adoption-applications` | body form adopsi, butuh login |
| GET | `/adoption-applications?status=` | admin |
| GET | `/adoption-applications/mine` | pengajuan milik user |
| PATCH | `/adoption-applications/:id/status` | body `status`, `admin_notes` |
| POST | `/feedbacks` | body `customer_name`, `rating`, `comment` |
| GET | `/feedbacks` | admin |
| POST | `/chat` | body `message`, `history`, balas `answer` |

## catatan untuk tim BE

- `users.role` di SQL berisi `adopter | admin | owner`, sedangkan validasi register di BE memakai `user | admin`. perlu disamakan.
- `cats.personality_tags` berupa jsonb array, frontend mengirim dan menerima array string.
- `cats.status` memakai label Indonesia: `Tersedia`, `Hanya di Kafe`, `Diadopsi`.
- `adoption_applications.status`: `Baru`, `Ditinjau`, `Diterima`, `Ditolak`, `Dikembalikan`.
- unggah foto kucing belum ada. frontend sementara memakai `photo_url` berupa path aset atau URL gambar.
